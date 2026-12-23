package service

import (
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/kiyona/ref-api/internal/domain"
	"github.com/shopspring/decimal"
	"gorm.io/gorm"
)

type PlaceOrderItemInput struct {
	SKU      string `json:"sku"`
	Quantity int    `json:"quantity"`
}

type PlaceOrderInput struct {
	TenantID        uuid.UUID             `json:"-"`
	CustomerUserID  *uuid.UUID            `json:"-"`
	IdempotencyKey  string                `json:"idempotencyKey"`
	CustomerName    string                `json:"customerName"`
	CustomerPhone   string                `json:"customerPhone"`
	CustomerEmail   string                `json:"customerEmail"`
	ShippingAddress string                `json:"shippingAddress"`
	PaymentMethod   string                `json:"paymentMethod"`
	ReferredByCode  string                `json:"referredByCode"`
	Items           []PlaceOrderItemInput `json:"items"`
}

// PlaceOrder executes order creation, L1-L6 commission calculation, Brand/SuperAdmin profit split,
// and double-entry PENDING ledger creation inside a single ACID transaction with idempotency.
func PlaceOrder(db *gorm.DB, in PlaceOrderInput) (*domain.Order, error) {
	if len(in.Items) == 0 {
		return nil, errors.New("order must contain at least one item")
	}
	if in.IdempotencyKey == "" {
		in.IdempotencyKey = uuid.New().String()
	}
	if in.PaymentMethod == "" {
		in.PaymentMethod = "COD"
	}

	var resultOrder domain.Order
	err := db.Transaction(func(tx *gorm.DB) error {
		// 1. Idempotency check
		var existing domain.Order
		if err := tx.Preload("Items").Where("tenant_id = ? AND idempotency_key = ?", in.TenantID, in.IdempotencyKey).First(&existing).Error; err == nil {
			resultOrder = existing
			return nil
		}

		// 2. Load tenant & active commission plan
		var tenant domain.Tenant
		if err := tx.First(&tenant, "id = ?", in.TenantID).Error; err != nil {
			return fmt.Errorf("tenant not found: %w", err)
		}

		var plan domain.CommissionPlan
		if err := tx.Where("tenant_id = ? AND is_active = TRUE", in.TenantID).Order("version DESC").First(&plan).Error; err != nil {
			return fmt.Errorf("active commission plan not found: %w", err)
		}

		// 3. Resolve direct distributor & upline chain (L1..L6)
		var directDistID *uuid.UUID
		var uplineChain []domain.Distributor
		if in.ReferredByCode != "" {
			var directDist domain.Distributor
			if err := tx.Where("tenant_id = ? AND distributor_code = ?", in.TenantID, in.ReferredByCode).First(&directDist).Error; err == nil {
				directDistID = &directDist.ID
				uplineChain, err = GetUplineChain(tx, in.TenantID, directDist.ID, plan.MaxLayers)
				if err != nil {
					return err
				}
			}
		}

		// 4. Resolve SKUs & build order items
		var calcInputs []CommissionLineInput
		var orderItems []domain.OrderItem
		for _, item := range in.Items {
			if item.Quantity <= 0 {
				return errors.New("item quantity must be positive")
			}
			var prod domain.Product
			if err := tx.Where("tenant_id = ? AND sku = ?", in.TenantID, item.SKU).First(&prod).Error; err != nil {
				return fmt.Errorf("product sku %s not found: %w", item.SKU, err)
			}
			qty := decimal.NewFromInt(int64(item.Quantity))
			pID := prod.ID
			orderItems = append(orderItems, domain.OrderItem{
				ID:                 uuid.New(),
				ProductID:          &pID,
				SKU:                prod.SKU,
				ProductName:        prod.Name,
				Quantity:           item.Quantity,
				UnitCostPrice:      prod.CostPrice,
				UnitWholesalePrice: prod.WholesaleJSPrice,
				UnitMarketPrice:    prod.CommissionableMarketPrice,
				UnitRetailPrice:    prod.StorefrontRetailPrice,
				LineMarketRevenue:  prod.CommissionableMarketPrice.Mul(qty).Round(2),
				LineUnitCost:       prod.CostPrice.Mul(qty).Round(2),
			})
			calcInputs = append(calcInputs, CommissionLineInput{
				UnitCostPrice:   prod.CostPrice,
				UnitMarketPrice: prod.CommissionableMarketPrice,
				Quantity:        item.Quantity,
			})
		}

		// 5. Compute Commission & Profit Split
		split := CalculateOrderProfitSplit(calcInputs, plan, uplineChain, tenant.PlatformProfitSharePct)

		orderID := uuid.New()
		orderNum := fmt.Sprintf("ORD-%d-%s", time.Now().Year(), stringsToUpperShort(orderID.String()))
		planID := plan.ID

		order := domain.Order{
			ID:                             orderID,
			TenantID:                       in.TenantID,
			OrderNumber:                    orderNum,
			IdempotencyKey:                 in.IdempotencyKey,
			CustomerName:                   in.CustomerName,
			CustomerPhone:                  in.CustomerPhone,
			CustomerEmail:                  in.CustomerEmail,
			CustomerUserID:                 in.CustomerUserID,
			ShippingAddress:                in.ShippingAddress,
			PaymentMethod:                  in.PaymentMethod,
			Status:                         domain.OrderStatusPlaced,
			ReferredByCode:                 in.ReferredByCode,
			DirectDistributorID:            directDistID,
			CommissionPlanID:               &planID,
			PlatformProfitSharePctSnapshot: tenant.PlatformProfitSharePct,
			TotalMarketRevenue:             split.TotalMarketRevenue,
			DeliveryCharge:                 tenant.DeliveryCharge.Round(2),
			TotalUnitCost:                  split.TotalUnitCost,
			TotalDistributorCommissions:    split.TotalDistributorCommissions,
			RetainedUnallocatedAmount:      split.RetainedUnallocatedAmount,
			BrandGrossProfit:               split.BrandGrossProfit,
			SuperAdminShare:                split.SuperAdminShare,
			BrandNetProfit:                 split.BrandNetProfit,
			PlacedAt:                       time.Now(),
		}
		if err := tx.Create(&order).Error; err != nil {
			return err
		}

		for i := range orderItems {
			orderItems[i].OrderID = order.ID
		}
		if err := tx.Create(&orderItems).Error; err != nil {
			return err
		}
		order.Items = orderItems

		// 6. Create immutable PENDING ledger entries
		oID := order.ID
		var ledgerEntries []domain.LedgerEntry
		for _, lp := range split.LayerPayouts {
			dID := lp.DistributorID
			ledgerEntries = append(ledgerEntries, domain.LedgerEntry{
				ID:              uuid.New(),
				TenantID:        in.TenantID,
				OrderID:         &oID,
				BeneficiaryType: domain.BeneficiaryDistributor,
				DistributorID:   &dID,
				Layer:           lp.Layer,
				EntryType:       domain.LedgerTypeCommissionCredit,
				Amount:          lp.Amount,
				Status:          domain.LedgerStatusPending,
				Description:     fmt.Sprintf("L%d commission (%s%%) for %s", lp.Layer, lp.Percentage.StringFixed(2), order.OrderNumber),
			})
		}

		if split.BrandNetProfit.IsPositive() {
			ledgerEntries = append(ledgerEntries, domain.LedgerEntry{
				ID:              uuid.New(),
				TenantID:        in.TenantID,
				OrderID:         &oID,
				BeneficiaryType: domain.BeneficiaryBrandAdmin,
				Layer:           0,
				EntryType:       domain.LedgerTypeBrandProfitCredit,
				Amount:          split.BrandNetProfit,
				Status:          domain.LedgerStatusPending,
				Description:     fmt.Sprintf("Brand Net Profit for %s (Gross %s - SuperAdmin %s)", order.OrderNumber, split.BrandGrossProfit.StringFixed(2), split.SuperAdminShare.StringFixed(2)),
			})
		}

		if split.SuperAdminShare.IsPositive() {
			ledgerEntries = append(ledgerEntries, domain.LedgerEntry{
				ID:              uuid.New(),
				TenantID:        in.TenantID,
				OrderID:         &oID,
				BeneficiaryType: domain.BeneficiarySuperAdmin,
				Layer:           0,
				EntryType:       domain.LedgerTypeSuperAdminShareCredit,
				Amount:          split.SuperAdminShare,
				Status:          domain.LedgerStatusPending,
				Description:     fmt.Sprintf("Platform Profit Share (%s%%) for %s", tenant.PlatformProfitSharePct.StringFixed(2), order.OrderNumber),
			})
		}

		if len(ledgerEntries) > 0 {
			if err := tx.Create(&ledgerEntries).Error; err != nil {
				return err
			}
		}

		if in.CustomerUserID != nil {
			var customer domain.User
			if err := tx.Where("id = ? AND tenant_id = ? AND role = ?", *in.CustomerUserID, in.TenantID, domain.RoleCustomer).First(&customer).Error; err != nil {
				return fmt.Errorf("customer account not found: %w", err)
			}
			customer.FullName = in.CustomerName
			customer.Phone = in.CustomerPhone
			customer.Address = in.ShippingAddress
			if err := tx.Save(&customer).Error; err != nil {
				return fmt.Errorf("failed to save customer delivery details: %w", err)
			}
		}

		resultOrder = order
		return nil
	})
	if err != nil {
		return nil, err
	}
	return &resultOrder, nil
}

// UpdateOrderStatus transitions COD order status and atomically clears or voids all associated ledger entries.
func UpdateOrderStatus(db *gorm.DB, tenantID, orderID uuid.UUID, newStatus string) (*domain.Order, error) {
	var updated domain.Order
	err := db.Transaction(func(tx *gorm.DB) error {
		var order domain.Order
		if err := tx.Where("id = ? AND tenant_id = ?", orderID, tenantID).First(&order).Error; err != nil {
			return err
		}

		now := time.Now()
		order.Status = newStatus

		switch newStatus {
		case domain.OrderStatusDeliveredPaid:
			order.ClearedAt = &now
			if err := tx.Model(&domain.LedgerEntry{}).
				Where("order_id = ? AND status = ?", order.ID, domain.LedgerStatusPending).
				Update("status", domain.LedgerStatusCleared).Error; err != nil {
				return err
			}
		case domain.OrderStatusCancelled, domain.OrderStatusReturned:
			order.VoidedAt = &now
			if err := tx.Model(&domain.LedgerEntry{}).
				Where("order_id = ? AND status = ?", order.ID, domain.LedgerStatusPending).
				Update("status", domain.LedgerStatusVoided).Error; err != nil {
				return err
			}
			// If any entries were already CLEARED, insert CLAWBACK_DEBIT entries
			var cleared []domain.LedgerEntry
			if err := tx.Where("order_id = ? AND status = ?", order.ID, domain.LedgerStatusCleared).Find(&cleared).Error; err != nil {
				return err
			}
			for _, ce := range cleared {
				oID := order.ID
				clawback := domain.LedgerEntry{
					ID:              uuid.New(),
					TenantID:        order.TenantID,
					OrderID:         &oID,
					BeneficiaryType: ce.BeneficiaryType,
					DistributorID:   ce.DistributorID,
					Layer:           ce.Layer,
					EntryType:       domain.LedgerTypeClawbackDebit,
					Amount:          ce.Amount.Neg(),
					Status:          domain.LedgerStatusCleared,
					Description:     fmt.Sprintf("Clawback for %s (%s)", order.OrderNumber, newStatus),
				}
				if err := tx.Create(&clawback).Error; err != nil {
					return err
				}
			}
		}

		if err := tx.Save(&order).Error; err != nil {
			return err
		}
		updated = order
		return nil
	})
	if err != nil {
		return nil, err
	}
	return &updated, nil
}

func stringsToUpperShort(s string) string {
	out := ""
	for _, r := range s {
		if (r >= '0' && r <= '9') || (r >= 'a' && r <= 'f') || (r >= 'A' && r <= 'F') {
			if r >= 'a' && r <= 'f' {
				r -= 32
			}
			out += string(r)
			if len(out) == 6 {
				break
			}
		}
	}
	return out
}

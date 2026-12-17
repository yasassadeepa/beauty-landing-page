package service

import (
	"github.com/google/uuid"
	"github.com/kiyona/ref-api/internal/domain"
	"github.com/shopspring/decimal"
)

type CommissionLineInput struct {
	UnitCostPrice   decimal.Decimal
	UnitMarketPrice decimal.Decimal
	Quantity        int
}

type LayerPayout struct {
	Layer           int             `json:"layer"`
	DistributorID   uuid.UUID       `json:"distributorId"`
	DistributorCode string          `json:"distributorCode"`
	Percentage      decimal.Decimal `json:"percentage"`
	Amount          decimal.Decimal `json:"amount"`
}

type ProfitSplitResult struct {
	TotalMarketRevenue          decimal.Decimal `json:"totalMarketRevenue"`
	TotalUnitCost               decimal.Decimal `json:"totalUnitCost"`
	TotalDistributorCommissions decimal.Decimal `json:"totalDistributorCommissions"`
	RetainedUnallocatedAmount   decimal.Decimal `json:"retainedUnallocatedAmount"`
	BrandGrossProfit            decimal.Decimal `json:"brandGrossProfit"`
	SuperAdminShare             decimal.Decimal `json:"superAdminShare"`
	BrandNetProfit              decimal.Decimal `json:"brandNetProfit"`
	LayerPayouts                []LayerPayout   `json:"layerPayouts"`
}

var hundred = decimal.NewFromInt(100)
var fifty = decimal.NewFromInt(50)

// CalculateOrderProfitSplit computes L1-L6 distributor commissions, retained unallocated/breakage,
// Brand Admin gross profit, Super Admin platform share, and Brand Admin net take-home profit
// using exact decimal arithmetic (shopspring/decimal).
func CalculateOrderProfitSplit(
	items []CommissionLineInput,
	plan domain.CommissionPlan,
	uplineChain []domain.Distributor, // index 0 = L1 direct seller, index 1 = L2 introducer, etc.
	platformProfitSharePct decimal.Decimal,
) ProfitSplitResult {
	totalMarketRevenue := decimal.Zero
	totalUnitCost := decimal.Zero

	for _, item := range items {
		qty := decimal.NewFromInt(int64(item.Quantity))
		totalMarketRevenue = totalMarketRevenue.Add(item.UnitMarketPrice.Mul(qty))
		totalUnitCost = totalUnitCost.Add(item.UnitCostPrice.Mul(qty))
	}

	totalMarketRevenue = totalMarketRevenue.Round(2)
	totalUnitCost = totalUnitCost.Round(2)

	calcBase := totalMarketRevenue
	if plan.CalculationBase == domain.CalcBaseProfitMargin {
		calcBase = totalMarketRevenue.Sub(totalUnitCost)
		if calcBase.IsNegative() {
			calcBase = decimal.Zero
		}
	}

	// Build active upline list if DYNAMIC_COMPRESSION is enabled
	activeUpline := make([]*domain.Distributor, 0, len(uplineChain))
	if plan.MissingUplineRule == domain.MissingUplineCompressed {
		for i := range uplineChain {
			if uplineChain[i].Status == "ACTIVE" {
				d := uplineChain[i]
				activeUpline = append(activeUpline, &d)
			}
		}
	} else {
		// RETAINED_BY_BRAND_ADMIN: positional mapping (inactive or missing slots are retained by Brand Admin)
		for i := range uplineChain {
			if uplineChain[i].Status == "ACTIVE" {
				d := uplineChain[i]
				activeUpline = append(activeUpline, &d)
			} else {
				activeUpline = append(activeUpline, nil)
			}
		}
	}

	totalDistCommissions := decimal.Zero
	totalConfiguredPct := decimal.Zero
	missingLayerBreakage := decimal.Zero
	payouts := make([]LayerPayout, 0, len(plan.LayerPercentages))

	for _, layerCfg := range plan.LayerPercentages {
		if layerCfg.Layer < 1 || layerCfg.Layer > plan.MaxLayers {
			continue
		}
		totalConfiguredPct = totalConfiguredPct.Add(layerCfg.Pct)
		layerAmt := calcBase.Mul(layerCfg.Pct).Div(hundred).Round(2)

		uplineIdx := layerCfg.Layer - 1
		if uplineIdx < len(activeUpline) && activeUpline[uplineIdx] != nil && layerAmt.IsPositive() {
			dist := activeUpline[uplineIdx]
			payouts = append(payouts, LayerPayout{
				Layer:           layerCfg.Layer,
				DistributorID:   dist.ID,
				DistributorCode: dist.DistributorCode,
				Percentage:      layerCfg.Pct,
				Amount:          layerAmt,
			})
			totalDistCommissions = totalDistCommissions.Add(layerAmt)
		} else {
			missingLayerBreakage = missingLayerBreakage.Add(layerAmt)
		}
	}

	// Unallocated distribution margin (e.g., 50% - 49.5% = 0.5% on Market Price) + missing upline breakage
	unallocatedPct := fifty.Sub(totalConfiguredPct)
	unallocatedBaseAmt := decimal.Zero
	if unallocatedPct.IsPositive() {
		unallocatedBaseAmt = calcBase.Mul(unallocatedPct).Div(hundred).Round(2)
	}
	retainedUnallocated := unallocatedBaseAmt.Add(missingLayerBreakage).Round(2)

	// P_brand = R - C - D
	brandGrossProfit := totalMarketRevenue.Sub(totalUnitCost).Sub(totalDistCommissions).Round(2)

	// S_admin = max(0, P_brand * (alpha / 100))
	superAdminShare := decimal.Zero
	if brandGrossProfit.IsPositive() && platformProfitSharePct.IsPositive() {
		superAdminShare = brandGrossProfit.Mul(platformProfitSharePct).Div(hundred).Round(2)
	}

	// N_brand = P_brand - S_admin
	brandNetProfit := brandGrossProfit.Sub(superAdminShare).Round(2)

	return ProfitSplitResult{
		TotalMarketRevenue:          totalMarketRevenue,
		TotalUnitCost:               totalUnitCost,
		TotalDistributorCommissions: totalDistCommissions,
		RetainedUnallocatedAmount:   retainedUnallocated,
		BrandGrossProfit:            brandGrossProfit,
		SuperAdminShare:             superAdminShare,
		BrandNetProfit:              brandNetProfit,
		LayerPayouts:                payouts,
	}
}


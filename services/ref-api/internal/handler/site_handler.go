package handler

import (
	"encoding/json"
	"fmt"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/kiyona/ref-api/internal/domain"
	"github.com/kiyona/ref-api/internal/middleware"
	"github.com/kiyona/ref-api/internal/service"
	"github.com/shopspring/decimal"
	"gorm.io/gorm"
)

type SiteHandler struct {
	DB *gorm.DB
}

func (h *SiteHandler) resolveTenantID(r *http.Request) (uuid.UUID, bool) {
	claims := middleware.GetClaims(r.Context())
	if claims.TenantID != nil {
		return *claims.TenantID, true
	}
	if q := r.URL.Query().Get("tenantId"); q != "" {
		if id, err := uuid.Parse(q); err == nil {
			return id, true
		}
	}
	return uuid.Nil, false
}

func (h *SiteHandler) Dashboard(w http.ResponseWriter, r *http.Request) {
	tenantID, ok := h.resolveTenantID(r)
	if !ok {
		writeError(w, http.StatusBadRequest, "tenant context required")
		return
	}

	var tenant domain.Tenant
	h.DB.First(&tenant, "id = ?", tenantID)

	var stats struct {
		TotalGMV                decimal.Decimal `json:"totalGmv"`
		TotalUnitCost           decimal.Decimal `json:"totalUnitCost"`
		TotalCommissionsPending decimal.Decimal `json:"totalCommissionsPending"`
		TotalCommissionsCleared decimal.Decimal `json:"totalCommissionsCleared"`
		TotalRetainedBreakage   decimal.Decimal `json:"totalRetainedBreakage"`
		TotalBrandGrossProfit   decimal.Decimal `json:"totalBrandGrossProfit"`
		TotalSuperAdminFee      decimal.Decimal `json:"totalSuperAdminFee"`
		TotalBrandNetProfit     decimal.Decimal `json:"totalBrandNetProfit"`
		OrderCount              int64           `json:"orderCount"`
	}

	h.DB.Raw(`
		SELECT
			COALESCE(SUM(CASE WHEN status NOT IN ('ORDER_CANCELLED','RETURNED') THEN total_market_revenue ELSE 0 END), 0) AS total_gmv,
			COALESCE(SUM(CASE WHEN status NOT IN ('ORDER_CANCELLED','RETURNED') THEN total_unit_cost ELSE 0 END), 0) AS total_unit_cost,
			COALESCE(SUM(CASE WHEN status NOT IN ('ORDER_CANCELLED','RETURNED','ORDER_DELIVERED_PAID') THEN total_distributor_commissions ELSE 0 END), 0) AS total_commissions_pending,
			COALESCE(SUM(CASE WHEN status = 'ORDER_DELIVERED_PAID' THEN total_distributor_commissions ELSE 0 END), 0) AS total_commissions_cleared,
			COALESCE(SUM(CASE WHEN status NOT IN ('ORDER_CANCELLED','RETURNED') THEN retained_unallocated_amount ELSE 0 END), 0) AS total_retained_breakage,
			COALESCE(SUM(CASE WHEN status NOT IN ('ORDER_CANCELLED','RETURNED') THEN brand_gross_profit ELSE 0 END), 0) AS total_brand_gross_profit,
			COALESCE(SUM(CASE WHEN status NOT IN ('ORDER_CANCELLED','RETURNED') THEN super_admin_share ELSE 0 END), 0) AS total_super_admin_fee,
			COALESCE(SUM(CASE WHEN status NOT IN ('ORDER_CANCELLED','RETURNED') THEN brand_net_profit ELSE 0 END), 0) AS total_brand_net_profit,
			COUNT(*) AS order_count
		FROM orders
		WHERE tenant_id = ?
	`, tenantID).Scan(&stats)

	var distCount int64
	h.DB.Model(&domain.Distributor{}).Where("tenant_id = ? AND status = 'ACTIVE'", tenantID).Count(&distCount)

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"tenant":             tenant,
		"stats":              stats,
		"activeDistributors": distCount,
	})
}

func (h *SiteHandler) UpdateSettings(w http.ResponseWriter, r *http.Request) {
	tenantID, ok := h.resolveTenantID(r)
	if !ok {
		writeError(w, http.StatusBadRequest, "tenant context required")
		return
	}

	var body struct {
		DeliveryCharge *decimal.Decimal `json:"deliveryCharge"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid settings payload")
		return
	}
	if body.DeliveryCharge == nil {
		writeError(w, http.StatusBadRequest, "deliveryCharge is required")
		return
	}
	if body.DeliveryCharge.IsNegative() {
		writeError(w, http.StatusBadRequest, "deliveryCharge cannot be negative")
		return
	}

	claims := middleware.GetClaims(r.Context())
	var tenant domain.Tenant
	err := h.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.First(&tenant, "id = ?", tenantID).Error; err != nil {
			return err
		}
		oldCharge := tenant.DeliveryCharge
		tenant.DeliveryCharge = body.DeliveryCharge.Round(2)
		if err := tx.Save(&tenant).Error; err != nil {
			return err
		}
		return tx.Create(&domain.AuditLog{
			ID:          uuid.New(),
			TenantID:    &tenant.ID,
			ActorUserID: &claims.UserID,
			ActorRole:   claims.Role,
			Action:      "DELIVERY_CHARGE_UPDATED",
			EntityType:  "TENANT",
			EntityID:    tenant.ID.String(),
			Details:     fmt.Sprintf(`{"oldDeliveryCharge":"%s","deliveryCharge":"%s"}`, oldCharge.StringFixed(2), tenant.DeliveryCharge.StringFixed(2)),
		}).Error
	})
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update delivery charge")
		return
	}
	writeJSON(w, http.StatusOK, tenant)
}

func (h *SiteHandler) ListProducts(w http.ResponseWriter, r *http.Request) {
	tenantID, ok := h.resolveTenantID(r)
	if !ok {
		writeError(w, http.StatusBadRequest, "tenant context required")
		return
	}
	var products []domain.Product
	h.DB.Where("tenant_id = ?", tenantID).Order("name ASC").Find(&products)
	writeJSON(w, http.StatusOK, map[string]interface{}{"products": products})
}

func (h *SiteHandler) UpsertProduct(w http.ResponseWriter, r *http.Request) {
	tenantID, ok := h.resolveTenantID(r)
	if !ok {
		writeError(w, http.StatusBadRequest, "tenant context required")
		return
	}
	var p domain.Product
	if err := json.NewDecoder(r.Body).Decode(&p); err != nil {
		writeError(w, http.StatusBadRequest, "invalid product payload")
		return
	}
	p.TenantID = tenantID
	if p.ID == uuid.Nil {
		p.ID = uuid.New()
		if err := h.DB.Create(&p).Error; err != nil {
			writeError(w, http.StatusBadRequest, err.Error())
			return
		}
		writeJSON(w, http.StatusCreated, p)
		return
	}
	if err := h.DB.Model(&domain.Product{}).Where("id = ? AND tenant_id = ?", p.ID, tenantID).Updates(&p).Error; err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, p)
}

func (h *SiteHandler) ListCommissionPlans(w http.ResponseWriter, r *http.Request) {
	tenantID, ok := h.resolveTenantID(r)
	if !ok {
		writeError(w, http.StatusBadRequest, "tenant context required")
		return
	}
	var plans []domain.CommissionPlan
	h.DB.Where("tenant_id = ?", tenantID).Order("version DESC").Find(&plans)
	writeJSON(w, http.StatusOK, map[string]interface{}{"plans": plans})
}

func (h *SiteHandler) CreateCommissionPlan(w http.ResponseWriter, r *http.Request) {
	tenantID, ok := h.resolveTenantID(r)
	if !ok {
		writeError(w, http.StatusBadRequest, "tenant context required")
		return
	}
	var plan domain.CommissionPlan
	if err := json.NewDecoder(r.Body).Decode(&plan); err != nil {
		writeError(w, http.StatusBadRequest, "invalid commission plan")
		return
	}
	var maxVer int
	h.DB.Model(&domain.CommissionPlan{}).Where("tenant_id = ?", tenantID).Select("COALESCE(MAX(version), 0)").Scan(&maxVer)

	plan.ID = uuid.New()
	plan.TenantID = tenantID
	plan.Version = maxVer + 1
	plan.IsActive = true

	err := h.DB.Transaction(func(tx *gorm.DB) error {
		tx.Model(&domain.CommissionPlan{}).Where("tenant_id = ?", tenantID).Update("is_active", false)
		return tx.Create(&plan).Error
	})
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusCreated, plan)
}

func (h *SiteHandler) ListDistributors(w http.ResponseWriter, r *http.Request) {
	tenantID, ok := h.resolveTenantID(r)
	if !ok {
		writeError(w, http.StatusBadRequest, "tenant context required")
		return
	}
	var dists []domain.Distributor
	h.DB.Where("tenant_id = ?", tenantID).Order("joined_at DESC").Find(&dists)
	writeJSON(w, http.StatusOK, map[string]interface{}{"distributors": dists})
}

func (h *SiteHandler) ListOrders(w http.ResponseWriter, r *http.Request) {
	tenantID, ok := h.resolveTenantID(r)
	if !ok {
		writeError(w, http.StatusBadRequest, "tenant context required")
		return
	}
	var orders []domain.Order
	h.DB.Preload("Items").Where("tenant_id = ?", tenantID).Order("placed_at DESC").Limit(100).Find(&orders)
	writeJSON(w, http.StatusOK, map[string]interface{}{"orders": orders})
}

func (h *SiteHandler) UpdateOrderStatus(w http.ResponseWriter, r *http.Request) {
	tenantID, ok := h.resolveTenantID(r)
	if !ok {
		writeError(w, http.StatusBadRequest, "tenant context required")
		return
	}
	orderID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid order id")
		return
	}
	var body struct {
		Status string `json:"status"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil || body.Status == "" {
		writeError(w, http.StatusBadRequest, "status is required")
		return
	}
	order, err := service.UpdateOrderStatus(h.DB, tenantID, orderID, body.Status)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, order)
}

func (h *SiteHandler) ListPayouts(w http.ResponseWriter, r *http.Request) {
	tenantID, ok := h.resolveTenantID(r)
	if !ok {
		writeError(w, http.StatusBadRequest, "tenant context required")
		return
	}
	var payouts []domain.PayoutRequest
	h.DB.Where("tenant_id = ?", tenantID).Order("requested_at DESC").Find(&payouts)
	writeJSON(w, http.StatusOK, map[string]interface{}{"payouts": payouts})
}

func (h *SiteHandler) ProcessPayout(w http.ResponseWriter, r *http.Request) {
	tenantID, ok := h.resolveTenantID(r)
	if !ok {
		writeError(w, http.StatusBadRequest, "tenant context required")
		return
	}
	claims := middleware.GetClaims(r.Context())
	payoutID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid payout id")
		return
	}
	var body struct {
		Status        string `json:"status"`
		BankReference string `json:"bankReference"`
		Notes         string `json:"notes"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil || body.Status == "" {
		writeError(w, http.StatusBadRequest, "status is required")
		return
	}
	updated, err := service.ProcessPayout(h.DB, tenantID, payoutID, claims.UserID, body.Status, body.BankReference, body.Notes)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, updated)
}

func (h *SiteHandler) ReferralTree(w http.ResponseWriter, r *http.Request) {
	tenantID, ok := h.resolveTenantID(r)
	if !ok {
		writeError(w, http.StatusBadRequest, "tenant context required")
		return
	}
	nodes, err := service.GetTenantReferralTree(h.DB, tenantID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load referral tree")
		return
	}
	writeJSON(w, http.StatusOK, map[string]interface{}{"nodes": nodes})
}

func (h *SiteHandler) Leaderboard(w http.ResponseWriter, r *http.Request) {
	tenantID, ok := h.resolveTenantID(r)
	if !ok {
		writeError(w, http.StatusBadRequest, "tenant context required")
		return
	}
	period := r.URL.Query().Get("period")
	entries, err := service.GetLeaderboard(h.DB, &tenantID, period)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load leaderboard")
		return
	}
	writeJSON(w, http.StatusOK, map[string]interface{}{"entries": entries})
}

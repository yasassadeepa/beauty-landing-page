package handler

import (
	"crypto/rand"
	"encoding/hex"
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

type AdminHandler struct {
	DB *gorm.DB
}

func randomKey(prefix string) string {
	b := make([]byte, 16)
	_, _ = rand.Read(b)
	return prefix + hex.EncodeToString(b)
}

func (h *AdminHandler) ListTenants(w http.ResponseWriter, r *http.Request) {
	var tenants []domain.Tenant
	h.DB.Order("created_at ASC").Find(&tenants)
	writeJSON(w, http.StatusOK, map[string]interface{}{"tenants": tenants})
}

func (h *AdminHandler) CreateTenant(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	var body struct {
		SiteID                 string          `json:"siteId"`
		Name                   string          `json:"name"`
		Domain                 string          `json:"domain"`
		WebhookURL             string          `json:"webhookUrl"`
		PlatformProfitSharePct decimal.Decimal `json:"platformProfitSharePct"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil || body.SiteID == "" || body.Name == "" {
		writeError(w, http.StatusBadRequest, "siteId and name are required")
		return
	}
	if body.PlatformProfitSharePct.IsZero() {
		body.PlatformProfitSharePct = decimal.NewFromInt(10)
	}

	t := domain.Tenant{
		ID:                     uuid.New(),
		SiteID:                 body.SiteID,
		Name:                   body.Name,
		Domain:                 body.Domain,
		WebhookURL:             body.WebhookURL,
		PublicAPIKey:           randomKey(body.SiteID + "_pub_"),
		SecretWebhookKey:       randomKey(body.SiteID + "_sec_"),
		PlatformProfitSharePct: body.PlatformProfitSharePct,
		Status:                 "ACTIVE",
	}
	if err := h.DB.Create(&t).Error; err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	h.DB.Create(&domain.AuditLog{
		ID:          uuid.New(),
		TenantID:    &t.ID,
		ActorUserID: &claims.UserID,
		ActorRole:   claims.Role,
		Action:      "TENANT_CREATED",
		EntityType:  "TENANT",
		EntityID:    t.ID.String(),
		Details:     fmt.Sprintf(`{"siteId":"%s","profitSharePct":"%s"}`, t.SiteID, t.PlatformProfitSharePct.StringFixed(2)),
	})

	writeJSON(w, http.StatusCreated, t)
}

func (h *AdminHandler) UpdateProfitShare(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	tenantID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid tenant id")
		return
	}
	var body struct {
		PlatformProfitSharePct decimal.Decimal `json:"platformProfitSharePct"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid payload")
		return
	}
	if body.PlatformProfitSharePct.IsNegative() || body.PlatformProfitSharePct.GreaterThan(decimal.NewFromInt(100)) {
		writeError(w, http.StatusBadRequest, "platformProfitSharePct must be between 0 and 100")
		return
	}

	var t domain.Tenant
	if err := h.DB.First(&t, "id = ?", tenantID).Error; err != nil {
		writeError(w, http.StatusNotFound, "tenant not found")
		return
	}
	oldPct := t.PlatformProfitSharePct
	t.PlatformProfitSharePct = body.PlatformProfitSharePct.Round(2)
	if err := h.DB.Save(&t).Error; err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}

	h.DB.Create(&domain.AuditLog{
		ID:          uuid.New(),
		TenantID:    &t.ID,
		ActorUserID: &claims.UserID,
		ActorRole:   claims.Role,
		Action:      "PROFIT_SHARE_UPDATED",
		EntityType:  "TENANT",
		EntityID:    t.ID.String(),
		Details:     fmt.Sprintf(`{"oldPct":"%s","newPct":"%s"}`, oldPct.StringFixed(2), t.PlatformProfitSharePct.StringFixed(2)),
	})

	writeJSON(w, http.StatusOK, t)
}

func (h *AdminHandler) UpdateTenant(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	tenantID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid tenant id")
		return
	}
	var body struct {
		Name       string `json:"name"`
		Domain     string `json:"domain"`
		WebhookURL string `json:"webhookUrl"`
		Status     string `json:"status"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid payload")
		return
	}
	var t domain.Tenant
	if err := h.DB.First(&t, "id = ?", tenantID).Error; err != nil {
		writeError(w, http.StatusNotFound, "tenant not found")
		return
	}
	if body.Name != "" {
		t.Name = body.Name
	}
	if body.Domain != "" {
		t.Domain = body.Domain
	}
	if body.WebhookURL != "" {
		t.WebhookURL = body.WebhookURL
	}
	if body.Status != "" {
		t.Status = body.Status
	}
	if err := h.DB.Save(&t).Error; err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	h.DB.Create(&domain.AuditLog{
		ID:          uuid.New(),
		TenantID:    &t.ID,
		ActorUserID: &claims.UserID,
		ActorRole:   claims.Role,
		Action:      "TENANT_UPDATED",
		EntityType:  "TENANT",
		EntityID:    t.ID.String(),
		Details:     fmt.Sprintf(`{"domain":"%s","status":"%s"}`, t.Domain, t.Status),
	})
	writeJSON(w, http.StatusOK, t)
}

func (h *AdminHandler) RotateKeys(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	tenantID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid tenant id")
		return
	}
	var t domain.Tenant
	if err := h.DB.First(&t, "id = ?", tenantID).Error; err != nil {
		writeError(w, http.StatusNotFound, "tenant not found")
		return
	}
	t.PublicAPIKey = randomKey(t.SiteID + "_pub_")
	t.SecretWebhookKey = randomKey(t.SiteID + "_sec_")
	if err := h.DB.Save(&t).Error; err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}

	h.DB.Create(&domain.AuditLog{
		ID:          uuid.New(),
		TenantID:    &t.ID,
		ActorUserID: &claims.UserID,
		ActorRole:   claims.Role,
		Action:      "TENANT_KEYS_ROTATED",
		EntityType:  "TENANT",
		EntityID:    t.ID.String(),
		Details:     `{"rotated":true}`,
	})

	writeJSON(w, http.StatusOK, t)
}

func (h *AdminHandler) Analytics(w http.ResponseWriter, r *http.Request) {
	var summary struct {
		TotalGMV              decimal.Decimal `json:"totalGmv"`
		TotalBrandGrossProfit decimal.Decimal `json:"totalBrandGrossProfit"`
		SuperAdminPending     decimal.Decimal `json:"superAdminPending"`
		SuperAdminCleared     decimal.Decimal `json:"superAdminCleared"`
		TotalDistCommissions  decimal.Decimal `json:"totalDistCommissions"`
		TotalOrders           int64           `json:"totalOrders"`
	}
	h.DB.Raw(`
		SELECT
			COALESCE(SUM(CASE WHEN status NOT IN ('ORDER_CANCELLED','RETURNED') THEN total_market_revenue ELSE 0 END), 0) AS total_gmv,
			COALESCE(SUM(CASE WHEN status NOT IN ('ORDER_CANCELLED','RETURNED') THEN brand_gross_profit ELSE 0 END), 0) AS total_brand_gross_profit,
			COALESCE(SUM(CASE WHEN status NOT IN ('ORDER_CANCELLED','RETURNED','ORDER_DELIVERED_PAID') THEN super_admin_share ELSE 0 END), 0) AS super_admin_pending,
			COALESCE(SUM(CASE WHEN status = 'ORDER_DELIVERED_PAID' THEN super_admin_share ELSE 0 END), 0) AS super_admin_cleared,
			COALESCE(SUM(CASE WHEN status NOT IN ('ORDER_CANCELLED','RETURNED') THEN total_distributor_commissions ELSE 0 END), 0) AS total_dist_commissions,
			COUNT(*) AS total_orders
		FROM orders
	`).Scan(&summary)

	var tenantCount, activeDists int64
	h.DB.Model(&domain.Tenant{}).Where("status = 'ACTIVE'").Count(&tenantCount)
	h.DB.Model(&domain.Distributor{}).Where("status = 'ACTIVE'").Count(&activeDists)

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"summary":            summary,
		"activeTenants":      tenantCount,
		"activeDistributors": activeDists,
	})
}

func (h *AdminHandler) RevenueLedger(w http.ResponseWriter, r *http.Request) {
	var orders []domain.Order
	h.DB.Order("placed_at DESC").Limit(100).Find(&orders)
	writeJSON(w, http.StatusOK, map[string]interface{}{"orders": orders})
}

func (h *AdminHandler) AuditLogs(w http.ResponseWriter, r *http.Request) {
	var logs []domain.AuditLog
	h.DB.Order("created_at DESC").Limit(100).Find(&logs)
	writeJSON(w, http.StatusOK, map[string]interface{}{"logs": logs})
}

func (h *AdminHandler) ReferralTree(w http.ResponseWriter, r *http.Request) {
	var tenantID uuid.UUID
	if q := r.URL.Query().Get("tenantId"); q != "" {
		id, err := uuid.Parse(q)
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid tenantId")
			return
		}
		tenantID = id
	} else {
		var t domain.Tenant
		if err := h.DB.Order("created_at ASC").First(&t).Error; err != nil {
			writeJSON(w, http.StatusOK, map[string]interface{}{"nodes": []interface{}{}})
			return
		}
		tenantID = t.ID
	}
	nodes, err := service.GetTenantReferralTree(h.DB, tenantID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load referral tree")
		return
	}
	writeJSON(w, http.StatusOK, map[string]interface{}{"nodes": nodes, "tenantId": tenantID})
}

func (h *AdminHandler) Leaderboard(w http.ResponseWriter, r *http.Request) {
	var tenantID *uuid.UUID
	if q := r.URL.Query().Get("tenantId"); q != "" {
		if id, err := uuid.Parse(q); err == nil {
			tenantID = &id
		}
	}
	period := r.URL.Query().Get("period")
	entries, err := service.GetLeaderboard(h.DB, tenantID, period)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load leaderboard")
		return
	}
	writeJSON(w, http.StatusOK, map[string]interface{}{"entries": entries})
}


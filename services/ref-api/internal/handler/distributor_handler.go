package handler

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/kiyona/ref-api/internal/domain"
	"github.com/kiyona/ref-api/internal/middleware"
	"github.com/kiyona/ref-api/internal/service"
	"github.com/shopspring/decimal"
	"gorm.io/gorm"
)

type DistributorHandler struct {
	DB *gorm.DB
}

func (h *DistributorHandler) getMyDistributor(r *http.Request) (*domain.Distributor, error) {
	claims := middleware.GetClaims(r.Context())
	var dist domain.Distributor
	if err := h.DB.Where("user_id = ?", claims.UserID).First(&dist).Error; err != nil {
		return nil, err
	}
	return &dist, nil
}

func (h *DistributorHandler) Dashboard(w http.ResponseWriter, r *http.Request) {
	dist, err := h.getMyDistributor(r)
	if err != nil {
		writeError(w, http.StatusNotFound, "distributor profile not found")
		return
	}

	wallet, err := service.GetDistributorWallet(h.DB, dist.ID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to compute wallet")
		return
	}

	var totalSales decimal.Decimal
	h.DB.Raw(`
		SELECT COALESCE(SUM(total_market_revenue), 0)
		FROM orders
		WHERE direct_distributor_id = ? AND status NOT IN ('ORDER_CANCELLED', 'RETURNED')
	`, dist.ID).Scan(&totalSales)

	var visitCount int64
	h.DB.Model(&domain.ReferralVisit{}).Where("distributor_id = ?", dist.ID).Count(&visitCount)

	downline, _ := service.GetDownlineTree(h.DB, dist.TenantID, dist.ID, 6)

	var referredCustomers []domain.User
	h.DB.Where("tenant_id = ? AND direct_distributor_id = ? AND role = ?", dist.TenantID, dist.ID, domain.RoleCustomer).
		Order("referred_at DESC NULLS LAST, created_at DESC").
		Limit(25).
		Find(&referredCustomers)

	var referredCustomerCount int64
	h.DB.Model(&domain.User{}).
		Where("tenant_id = ? AND direct_distributor_id = ? AND role = ?", dist.TenantID, dist.ID, domain.RoleCustomer).
		Count(&referredCustomerCount)

	var tenant domain.Tenant
	h.DB.First(&tenant, "id = ?", dist.TenantID)

	domainBase := strings.TrimRight(strings.TrimSpace(tenant.Domain), "/")
	if domainBase == "" {
		domainBase = "http://localhost:5173"
	} else if !strings.HasPrefix(domainBase, "http://") && !strings.HasPrefix(domainBase, "https://") {
		if strings.HasPrefix(domainBase, "localhost") || strings.HasPrefix(domainBase, "127.0.0.1") {
			domainBase = "http://" + domainBase
		} else {
			domainBase = "https://" + domainBase
		}
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"distributor":           dist,
		"tenant":                tenant,
		"wallet":                wallet,
		"totalSales":            totalSales.Round(2),
		"visitCount":            visitCount,
		"downlineCount":         len(downline),
		"referralLink":          domainBase + "/?ref=" + dist.DistributorCode,
		"referredCustomerCount": referredCustomerCount,
		"referredCustomers":     referredCustomers,
	})
}

func (h *DistributorHandler) Tree(w http.ResponseWriter, r *http.Request) {
	dist, err := h.getMyDistributor(r)
	if err != nil {
		writeError(w, http.StatusNotFound, "distributor profile not found")
		return
	}
	nodes, err := service.GetDownlineTree(h.DB, dist.TenantID, dist.ID, 6)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load downline tree")
		return
	}
	writeJSON(w, http.StatusOK, map[string]interface{}{
		"root":     dist,
		"downline": nodes,
	})
}

func (h *DistributorHandler) Commissions(w http.ResponseWriter, r *http.Request) {
	dist, err := h.getMyDistributor(r)
	if err != nil {
		writeError(w, http.StatusNotFound, "distributor profile not found")
		return
	}
	var entries []domain.LedgerEntry
	h.DB.Where("distributor_id = ?", dist.ID).Order("created_at DESC").Limit(100).Find(&entries)
	writeJSON(w, http.StatusOK, map[string]interface{}{"entries": entries})
}

func (h *DistributorHandler) Orders(w http.ResponseWriter, r *http.Request) {
	dist, err := h.getMyDistributor(r)
	if err != nil {
		writeError(w, http.StatusNotFound, "distributor profile not found")
		return
	}
	var orders []domain.Order
	h.DB.Preload("Items").Where(`
		direct_distributor_id = ? OR id IN (
			SELECT DISTINCT order_id FROM ledger_entries WHERE distributor_id = ? AND order_id IS NOT NULL
		)
	`, dist.ID, dist.ID).Order("placed_at DESC").Limit(100).Find(&orders)
	writeJSON(w, http.StatusOK, map[string]interface{}{"orders": orders})
}

func (h *DistributorHandler) RequestPayout(w http.ResponseWriter, r *http.Request) {
	dist, err := h.getMyDistributor(r)
	if err != nil {
		writeError(w, http.StatusNotFound, "distributor profile not found")
		return
	}
	var body struct {
		Amount            decimal.Decimal `json:"amount"`
		BankName          string          `json:"bankName"`
		BankAccountNumber string          `json:"bankAccountNumber"`
		BankAccountHolder string          `json:"bankAccountHolder"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid payout payload")
		return
	}

	req, err := service.RequestPayout(h.DB, *dist, body.Amount, body.BankName, body.BankAccountNumber, body.BankAccountHolder)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusCreated, req)
}

func (h *DistributorHandler) ListPayouts(w http.ResponseWriter, r *http.Request) {
	dist, err := h.getMyDistributor(r)
	if err != nil {
		writeError(w, http.StatusNotFound, "distributor profile not found")
		return
	}
	var payouts []domain.PayoutRequest
	h.DB.Where("distributor_id = ?", dist.ID).Order("requested_at DESC").Find(&payouts)
	writeJSON(w, http.StatusOK, map[string]interface{}{"payouts": payouts})
}

func (h *DistributorHandler) Leaderboard(w http.ResponseWriter, r *http.Request) {
	dist, err := h.getMyDistributor(r)
	if err != nil {
		writeError(w, http.StatusNotFound, "distributor profile not found")
		return
	}
	period := r.URL.Query().Get("period")
	entries, err := service.GetLeaderboard(h.DB, &dist.TenantID, period)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load leaderboard")
		return
	}
	writeJSON(w, http.StatusOK, map[string]interface{}{"entries": entries})
}

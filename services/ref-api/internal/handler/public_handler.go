package handler

import (
	"encoding/json"
	"net/http"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/kiyona/ref-api/internal/auth"
	"github.com/kiyona/ref-api/internal/config"
	"github.com/kiyona/ref-api/internal/domain"
	"github.com/kiyona/ref-api/internal/middleware"
	"github.com/kiyona/ref-api/internal/service"
	"gorm.io/gorm"
)

type PublicHandler struct {
	DB  *gorm.DB
	Cfg *config.Config
}

func (h *PublicHandler) TrackVisit(w http.ResponseWriter, r *http.Request) {
	tenant := middleware.GetTenant(r.Context())
	var body struct {
		ReferredByCode string `json:"referredByCode"`
		LandingURL     string `json:"landingUrl"`
		UserAgent      string `json:"userAgent"`
		SessionID      string `json:"sessionId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil || body.ReferredByCode == "" {
		writeError(w, http.StatusBadRequest, "referredByCode is required")
		return
	}

	var distID *uuid.UUID
	var dist domain.Distributor
	if err := h.DB.Where("tenant_id = ? AND distributor_code = ?", tenant.ID, body.ReferredByCode).First(&dist).Error; err == nil {
		distID = &dist.ID
	}

	visit := domain.ReferralVisit{
		ID:             uuid.New(),
		TenantID:       tenant.ID,
		DistributorID:  distID,
		ReferredByCode: body.ReferredByCode,
		LandingURL:     body.LandingURL,
		UserAgent:      body.UserAgent,
		SessionID:      body.SessionID,
		VisitedAt:      time.Now(),
	}
	if err := h.DB.Create(&visit).Error; err != nil {
		writeError(w, http.StatusInternalServerError, "failed to record visit")
		return
	}
	writeJSON(w, http.StatusCreated, map[string]interface{}{
		"status":         "recorded",
		"visitId":        visit.ID,
		"referredByCode": visit.ReferredByCode,
	})
}

func (h *PublicHandler) Settings(w http.ResponseWriter, r *http.Request) {
	tenant := middleware.GetTenant(r.Context())
	writeJSON(w, http.StatusOK, map[string]interface{}{
		"deliveryCharge": tenant.DeliveryCharge,
	})
}

func (h *PublicHandler) RegisterDistributor(w http.ResponseWriter, r *http.Request) {
	tenant := middleware.GetTenant(r.Context())
	var body struct {
		FullName       string `json:"fullName"`
		Address        string `json:"address"`
		NIC            string `json:"nic"`
		ContactNumber  string `json:"contactNumber"`
		Email          string `json:"email"`
		Password       string `json:"password"`
		ReferredByCode string `json:"referredByCode"`
		TermsAccepted  bool   `json:"termsAccepted"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	if body.FullName == "" || body.NIC == "" || body.ContactNumber == "" || body.Email == "" {
		writeError(w, http.StatusBadRequest, "fullName, nic, contactNumber, and email are required")
		return
	}
	if !body.TermsAccepted {
		writeError(w, http.StatusBadRequest, "termsAccepted must be true")
		return
	}

	out, err := service.RegisterDistributor(h.DB, service.RegisterDistributorInput{
		TenantID:       tenant.ID,
		FullName:       body.FullName,
		Address:        body.Address,
		NIC:            body.NIC,
		ContactNumber:  body.ContactNumber,
		Email:          body.Email,
		Password:       body.Password,
		ReferredByCode: body.ReferredByCode,
	})
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	portalURL := "https://app.aaryanayurveda.com/login"
	if h.Cfg != nil {
		portalBase := strings.TrimRight(strings.TrimSpace(h.Cfg.RefPortalURL), "/")
		if portalBase != "" {
			if !strings.HasPrefix(portalBase, "http://") && !strings.HasPrefix(portalBase, "https://") {
				portalBase = "https://" + portalBase
			}
			if strings.HasSuffix(portalBase, "/login") {
				portalURL = portalBase
			} else {
				portalURL = portalBase + "/login"
			}
		}
	}

	writeJSON(w, http.StatusCreated, map[string]interface{}{
		"distributorId":     out.Distributor.ID,
		"distributorCode":   out.Distributor.DistributorCode,
		"referredByCode":    out.Distributor.ReferredByCode,
		"email":             out.Distributor.Email,
		"generatedPassword": out.GeneratedPass,
		"portalUrl":         portalURL,
	})
}

func (h *PublicHandler) PlaceOrder(w http.ResponseWriter, r *http.Request) {
	tenant := middleware.GetTenant(r.Context())
	var body service.PlaceOrderInput
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid order payload")
		return
	}
	body.TenantID = tenant.ID
	body.CustomerUserID = nil
	if authHeader := r.Header.Get("Authorization"); strings.HasPrefix(authHeader, "Bearer ") && h.Cfg != nil {
		if claims, err := auth.ParseToken(strings.TrimPrefix(authHeader, "Bearer "), h.Cfg.JWTSecret); err == nil {
			if claims.Role == domain.RoleCustomer && claims.TenantID != nil && *claims.TenantID == tenant.ID {
				uID := claims.UserID
				body.CustomerUserID = &uID
				body.CustomerEmail = claims.Email
			}
		}
	}
	if body.CustomerName == "" || body.CustomerPhone == "" || body.ShippingAddress == "" {
		writeError(w, http.StatusBadRequest, "customerName, customerPhone, and shippingAddress are required")
		return
	}

	order, err := service.PlaceOrder(h.DB, body)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	writeJSON(w, http.StatusCreated, order)
}

func (h *PublicHandler) ListProducts(w http.ResponseWriter, r *http.Request) {
	tenant := middleware.GetTenant(r.Context())
	var products []domain.Product
	if err := h.DB.Where("tenant_id = ? AND is_active = TRUE", tenant.ID).Order("name ASC").Find(&products).Error; err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load products")
		return
	}
	writeJSON(w, http.StatusOK, map[string]interface{}{"products": products})
}

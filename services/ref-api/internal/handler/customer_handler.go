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

type CustomerHandler struct {
	DB  *gorm.DB
	Cfg *config.Config
}

func (h *CustomerHandler) Register(w http.ResponseWriter, r *http.Request) {
	tenant := middleware.GetTenant(r.Context())
	var body struct {
		FullName       string `json:"fullName"`
		Email          string `json:"email"`
		Phone          string `json:"phone"`
		Address        string `json:"address"`
		Password       string `json:"password"`
		ReferredByCode string `json:"referredByCode"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid registration payload")
		return
	}
	email := strings.TrimSpace(strings.ToLower(body.Email))
	if body.FullName == "" || email == "" || len(body.Password) < 6 {
		writeError(w, http.StatusBadRequest, "fullName, email, and password (min 6 chars) are required")
		return
	}

	tID := tenant.ID
	refCode := strings.TrimSpace(body.ReferredByCode)
	var directDistributorID *uuid.UUID
	var referredAt *time.Time
	if refCode != "" {
		var dist domain.Distributor
		if err := h.DB.Where("tenant_id = ? AND distributor_code = ?", tenant.ID, refCode).First(&dist).Error; err == nil {
			directDistributorID = &dist.ID
			now := time.Now()
			referredAt = &now
		}
	}

	var existing domain.User
	if err := h.DB.Where("email = ?", email).First(&existing).Error; err == nil {
		if existing.Role != domain.RoleCustomer {
			writeError(w, http.StatusConflict, "an account with this email already exists")
			return
		}
		if !auth.CheckPassword(existing.PasswordHash, body.Password) {
			writeError(w, http.StatusConflict, "this email already has an account. Please sign in, or use the same password to link it to this referral.")
			return
		}
		if existing.DirectDistributorID != nil {
			writeError(w, http.StatusConflict, "this customer account is already linked to a distributor")
			return
		}
		if directDistributorID == nil {
			writeError(w, http.StatusConflict, "this email already has an account. Open a distributor referral link, then register again to link it.")
			return
		}

		if strings.TrimSpace(body.FullName) != "" {
			existing.FullName = strings.TrimSpace(body.FullName)
		}
		existing.Phone = strings.TrimSpace(body.Phone)
		existing.Address = strings.TrimSpace(body.Address)
		existing.ReferredByCode = refCode
		existing.DirectDistributorID = directDistributorID
		existing.ReferredAt = referredAt
		if existing.TenantID == nil {
			existing.TenantID = &tID
		}
		if err := h.DB.Save(&existing).Error; err != nil {
			writeError(w, http.StatusInternalServerError, "failed to link existing account")
			return
		}
		accessTok, refreshTok, err := auth.GenerateTokenPair(
			existing.ID, existing.TenantID, existing.Email, existing.Role,
			h.Cfg.JWTSecret, h.Cfg.JWTRefreshSecret,
			h.Cfg.AccessTokenTTLMin, h.Cfg.RefreshTokenTTLMin,
		)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "failed to issue tokens")
			return
		}
		writeJSON(w, http.StatusOK, map[string]interface{}{
			"accessToken":  accessTok,
			"refreshToken": refreshTok,
			"user":         existing,
			"linked":       true,
		})
		return
	}

	hash, err := auth.HashPassword(body.Password)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to hash password")
		return
	}

	user := domain.User{
		ID:                  uuid.New(),
		TenantID:            &tID,
		Email:               email,
		PasswordHash:        hash,
		FullName:            strings.TrimSpace(body.FullName),
		Phone:               strings.TrimSpace(body.Phone),
		Address:             strings.TrimSpace(body.Address),
		ReferredByCode:      refCode,
		DirectDistributorID: directDistributorID,
		ReferredAt:          referredAt,
		Role:                domain.RoleCustomer,
		Status:              "ACTIVE",
	}
	if err := h.DB.Create(&user).Error; err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	accessTok, refreshTok, err := auth.GenerateTokenPair(
		user.ID, user.TenantID, user.Email, user.Role,
		h.Cfg.JWTSecret, h.Cfg.JWTRefreshSecret,
		h.Cfg.AccessTokenTTLMin, h.Cfg.RefreshTokenTTLMin,
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to issue tokens")
		return
	}

	writeJSON(w, http.StatusCreated, map[string]interface{}{
		"accessToken":  accessTok,
		"refreshToken": refreshTok,
		"user":         user,
	})
}

func (h *CustomerHandler) Login(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid login payload")
		return
	}
	email := strings.TrimSpace(strings.ToLower(body.Email))
	var user domain.User
	if err := h.DB.Where("email = ?", email).First(&user).Error; err != nil {
		writeError(w, http.StatusUnauthorized, "invalid email or password")
		return
	}
	if !auth.CheckPassword(user.PasswordHash, body.Password) {
		writeError(w, http.StatusUnauthorized, "invalid email or password")
		return
	}

	accessTok, refreshTok, err := auth.GenerateTokenPair(
		user.ID, user.TenantID, user.Email, user.Role,
		h.Cfg.JWTSecret, h.Cfg.JWTRefreshSecret,
		h.Cfg.AccessTokenTTLMin, h.Cfg.RefreshTokenTTLMin,
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to issue tokens")
		return
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"accessToken":  accessTok,
		"refreshToken": refreshTok,
		"user":         user,
	})
}

func (h *CustomerHandler) GetProfile(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	var user domain.User
	if err := h.DB.First(&user, "id = ?", claims.UserID).Error; err != nil {
		writeError(w, http.StatusNotFound, "user not found")
		return
	}
	response := map[string]interface{}{"user": user}
	if user.Role == domain.RoleDistributor {
		var distributor domain.Distributor
		if err := h.DB.Where("user_id = ?", user.ID).First(&distributor).Error; err != nil {
			writeError(w, http.StatusInternalServerError, "failed to load distributor profile")
			return
		}
		response["distributor"] = distributor
	}
	writeJSON(w, http.StatusOK, response)
}

func (h *CustomerHandler) BecomeDistributor(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	var body struct {
		FullName      string `json:"fullName"`
		Address       string `json:"address"`
		NIC           string `json:"nic"`
		ContactNumber string `json:"contactNumber"`
		TermsAccepted bool   `json:"termsAccepted"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid distributor registration payload")
		return
	}
	if !body.TermsAccepted {
		writeError(w, http.StatusBadRequest, "termsAccepted must be true")
		return
	}

	user, distributor, err := service.BecomeDistributor(h.DB, claims.UserID, service.BecomeDistributorInput{
		FullName:      body.FullName,
		Address:       body.Address,
		NIC:           body.NIC,
		ContactNumber: body.ContactNumber,
	})
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	accessTok, refreshTok, err := auth.GenerateTokenPair(
		user.ID, user.TenantID, user.Email, user.Role,
		h.Cfg.JWTSecret, h.Cfg.JWTRefreshSecret,
		h.Cfg.AccessTokenTTLMin, h.Cfg.RefreshTokenTTLMin,
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to issue distributor access token")
		return
	}
	writeJSON(w, http.StatusOK, map[string]interface{}{
		"accessToken":  accessTok,
		"refreshToken": refreshTok,
		"user":         user,
		"distributor":  distributor,
	})
}

func (h *CustomerHandler) UpdateProfile(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	var body struct {
		FullName string `json:"fullName"`
		Phone    string `json:"phone"`
		Address  string `json:"address"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid profile payload")
		return
	}

	var user domain.User
	if err := h.DB.First(&user, "id = ?", claims.UserID).Error; err != nil {
		writeError(w, http.StatusNotFound, "user not found")
		return
	}
	if strings.TrimSpace(body.FullName) != "" {
		user.FullName = strings.TrimSpace(body.FullName)
	}
	user.Phone = strings.TrimSpace(body.Phone)
	user.Address = strings.TrimSpace(body.Address)

	if err := h.DB.Save(&user).Error; err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update profile")
		return
	}
	writeJSON(w, http.StatusOK, map[string]interface{}{"user": user})
}

func (h *CustomerHandler) ListOrders(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	var orders []domain.Order
	h.DB.Preload("Items").
		Where("customer_user_id = ? OR (customer_email != '' AND LOWER(customer_email) = LOWER(?))", claims.UserID, claims.Email).
		Order("placed_at DESC").
		Limit(100).
		Find(&orders)

	writeJSON(w, http.StatusOK, map[string]interface{}{"orders": orders})
}

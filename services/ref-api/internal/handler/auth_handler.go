package handler

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/kiyona/ref-api/internal/auth"
	"github.com/kiyona/ref-api/internal/config"
	"github.com/kiyona/ref-api/internal/domain"
	"github.com/kiyona/ref-api/internal/middleware"
	"gorm.io/gorm"
)

type AuthHandler struct {
	DB  *gorm.DB
	Cfg *config.Config
}

func (h *AuthHandler) Login(w http.ResponseWriter, r *http.Request) {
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

func (h *AuthHandler) Refresh(w http.ResponseWriter, r *http.Request) {
	var body struct {
		RefreshToken string `json:"refreshToken"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil || body.RefreshToken == "" {
		writeError(w, http.StatusBadRequest, "refreshToken is required")
		return
	}
	claims, err := auth.ParseToken(body.RefreshToken, h.Cfg.JWTRefreshSecret)
	if err != nil {
		writeError(w, http.StatusUnauthorized, "invalid or expired refresh token")
		return
	}
	accessTok, refreshTok, err := auth.GenerateTokenPair(
		claims.UserID, claims.TenantID, claims.Email, claims.Role,
		h.Cfg.JWTSecret, h.Cfg.JWTRefreshSecret,
		h.Cfg.AccessTokenTTLMin, h.Cfg.RefreshTokenTTLMin,
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to refresh tokens")
		return
	}
	writeJSON(w, http.StatusOK, map[string]interface{}{
		"accessToken":  accessTok,
		"refreshToken": refreshTok,
	})
}

func (h *AuthHandler) Me(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	var user domain.User
	if err := h.DB.First(&user, "id = ?", claims.UserID).Error; err != nil {
		writeError(w, http.StatusNotFound, "user not found")
		return
	}

	var dists []domain.Distributor
	h.DB.Where("user_id = ?", user.ID).Find(&dists)

	var tenant *domain.Tenant
	if user.TenantID != nil {
		var t domain.Tenant
		if err := h.DB.First(&t, "id = ?", *user.TenantID).Error; err == nil {
			tenant = &t
		}
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"user":         user,
		"tenant":       tenant,
		"distributors": dists,
	})
}


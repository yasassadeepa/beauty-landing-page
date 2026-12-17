package middleware

import (
	"context"
	"net/http"
	"strings"

	"github.com/kiyona/ref-api/internal/auth"
	"github.com/kiyona/ref-api/internal/domain"
	"gorm.io/gorm"
)

type contextKey string

const (
	ClaimsContextKey contextKey = "jwtClaims"
	TenantContextKey contextKey = "apiTenant"
)

func JWTAuth(jwtSecret string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			authHeader := r.Header.Get("Authorization")
			if !strings.HasPrefix(authHeader, "Bearer ") {
				http.Error(w, `{"error":"missing or invalid authorization header"}`, http.StatusUnauthorized)
				return
			}
			tokenStr := strings.TrimPrefix(authHeader, "Bearer ")
			claims, err := auth.ParseToken(tokenStr, jwtSecret)
			if err != nil {
				http.Error(w, `{"error":"invalid or expired token"}`, http.StatusUnauthorized)
				return
			}
			ctx := context.WithValue(r.Context(), ClaimsContextKey, claims)
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

func RequireRole(roles ...string) func(http.Handler) http.Handler {
	allowed := make(map[string]bool, len(roles))
	for _, r := range roles {
		allowed[r] = true
	}
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			claims := GetClaims(r.Context())
			if claims == nil || !allowed[claims.Role] {
				http.Error(w, `{"error":"forbidden: insufficient role permissions"}`, http.StatusForbidden)
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}

func SiteAPIKeyAuth(db *gorm.DB) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			apiKey := strings.TrimSpace(r.Header.Get("X-Site-API-Key"))
			if apiKey == "" {
				apiKey = strings.TrimSpace(r.URL.Query().Get("apiKey"))
			}
			if apiKey == "" {
				http.Error(w, `{"error":"missing X-Site-API-Key header"}`, http.StatusUnauthorized)
				return
			}
			var tenant domain.Tenant
			if err := db.Where("public_api_key = ? AND status = 'ACTIVE'", apiKey).First(&tenant).Error; err != nil {
				http.Error(w, `{"error":"invalid or inactive site api key"}`, http.StatusUnauthorized)
				return
			}
			ctx := context.WithValue(r.Context(), TenantContextKey, &tenant)
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

func GetClaims(ctx context.Context) *auth.Claims {
	v, _ := ctx.Value(ClaimsContextKey).(*auth.Claims)
	return v
}

func GetTenant(ctx context.Context) *domain.Tenant {
	v, _ := ctx.Value(TenantContextKey).(*domain.Tenant)
	return v
}


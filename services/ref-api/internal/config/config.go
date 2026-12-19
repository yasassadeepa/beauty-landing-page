package config

import (
	"os"
	"strconv"
)

type Config struct {
	Port               string
	DatabaseURL        string
	RedisURL           string
	JWTSecret          string
	JWTRefreshSecret   string
	AccessTokenTTLMin  int
	RefreshTokenTTLMin int
	AllowedOrigins     string
	RefPortalURL       string
	SeedDemoData       bool
}

func Load() *Config {
	return &Config{
		Port:               getEnv("PORT", "8080"),
		DatabaseURL:        getEnv("DATABASE_URL", "postgres://postgres:postgres@127.0.0.1:55432/ref_system?sslmode=disable"),
		RedisURL:           getEnv("REDIS_URL", "redis://localhost:6379/0"),
		JWTSecret:          getEnv("JWT_SECRET", "dev-super-secret-jwt-key-change-in-prod"),
		JWTRefreshSecret:   getEnv("JWT_REFRESH_SECRET", "dev-super-secret-refresh-key-change-in-prod"),
		AccessTokenTTLMin:  getEnvInt("ACCESS_TOKEN_TTL_MIN", 120),
		RefreshTokenTTLMin: getEnvInt("REFRESH_TOKEN_TTL_MIN", 10080), // 7 days
		AllowedOrigins:     getEnv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174,https://app.aaryanayurveda.com"),
		RefPortalURL:       getEnv("REF_PORTAL_URL", "https://app.aaryanayurveda.com"),
		SeedDemoData:       getEnv("SEED_DEMO_DATA", "true") == "true",
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func getEnvInt(key string, fallback int) int {
	if v := os.Getenv(key); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			return n
		}
	}
	return fallback
}

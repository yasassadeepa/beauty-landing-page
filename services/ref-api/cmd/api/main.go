package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"strings"
	"syscall"
	"time"

	"github.com/go-chi/chi/v5"
	chimw "github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/kiyona/ref-api/internal/config"
	"github.com/kiyona/ref-api/internal/domain"
	"github.com/kiyona/ref-api/internal/handler"
	"github.com/kiyona/ref-api/internal/middleware"
	"github.com/kiyona/ref-api/internal/repository"
)

func main() {
	cfg := config.Load()

	db, err := repository.ConnectDB(cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("failed to connect to PostgreSQL: %v", err)
	}
	sqlDB, err := db.DB()
	if err != nil {
		log.Fatalf("failed to access PostgreSQL connection pool: %v", err)
	}
	defer sqlDB.Close()

	migrationsDir := os.Getenv("MIGRATIONS_DIR")
	if migrationsDir == "" {
		migrationsDir = filepath.Join(".", "migrations")
	}
	if err := repository.RunMigrations(db, migrationsDir); err != nil {
		log.Fatalf("failed to run SQL migrations: %v", err)
	}

	if cfg.SeedDemoData {
		if err := repository.SeedDemoUsers(db); err != nil {
			log.Printf("warning: demo seeding error: %v", err)
		}
	}

	r := chi.NewRouter()
	r.Use(chimw.Logger)
	r.Use(chimw.Recoverer)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   strings.Split(cfg.AllowedOrigins, ","),
		AllowedMethods:   []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-Site-API-Key", "Idempotency-Key"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"status":"ok","service":"ref-api"}`))
	})

	pubH := &handler.PublicHandler{DB: db, Cfg: cfg}
	authH := &handler.AuthHandler{DB: db, Cfg: cfg}
	custH := &handler.CustomerHandler{DB: db, Cfg: cfg}
	distH := &handler.DistributorHandler{DB: db}
	siteH := &handler.SiteHandler{DB: db}
	adminH := &handler.AdminHandler{DB: db}

	r.Route("/api/v1", func(r chi.Router) {
		// Public Storefront SDK Endpoints
		r.Route("/public", func(r chi.Router) {
			r.Use(middleware.SiteAPIKeyAuth(db))
			r.Get("/settings", pubH.Settings)
			r.Post("/referrals/visits", pubH.TrackVisit)
			r.Post("/distributors/register", pubH.RegisterDistributor)
			r.Post("/customers/register", custH.Register)
			r.Post("/customers/login", custH.Login)
			r.Post("/orders", pubH.PlaceOrder)
			r.Get("/products", pubH.ListProducts)
		})

		// Customer Profile & Orders Endpoints
		r.Route("/customer", func(r chi.Router) {
			r.Use(middleware.JWTAuth(cfg.JWTSecret))
			r.Get("/profile", custH.GetProfile)
			r.Patch("/profile", custH.UpdateProfile)
			r.Get("/orders", custH.ListOrders)
			r.With(middleware.RequireRole(domain.RoleCustomer)).Post("/become-distributor", custH.BecomeDistributor)
		})

		// Auth Endpoints
		r.Route("/auth", func(r chi.Router) {
			r.Post("/login", authH.Login)
			r.Post("/refresh", authH.Refresh)
			r.With(middleware.JWTAuth(cfg.JWTSecret)).Get("/me", authH.Me)
		})

		// Distributor Portal Endpoints
		r.Route("/distributor", func(r chi.Router) {
			r.Use(middleware.JWTAuth(cfg.JWTSecret))
			r.Use(middleware.RequireRole(domain.RoleDistributor))
			r.Get("/dashboard", distH.Dashboard)
			r.Get("/tree", distH.Tree)
			r.Get("/commissions", distH.Commissions)
			r.Get("/orders", distH.Orders)
			r.Post("/payouts", distH.RequestPayout)
			r.Get("/payouts", distH.ListPayouts)
			r.Get("/leaderboard", distH.Leaderboard)
		})

		// Brand Admin / Site Owner Portal Endpoints
		r.Route("/site", func(r chi.Router) {
			r.Use(middleware.JWTAuth(cfg.JWTSecret))
			r.Use(middleware.RequireRole(domain.RoleSiteOwner, domain.RoleSuperAdmin))
			r.Get("/dashboard", siteH.Dashboard)
			r.Get("/products", siteH.ListProducts)
			r.Post("/products", siteH.UpsertProduct)
			r.Put("/products", siteH.UpsertProduct)
			r.Get("/commission-plans", siteH.ListCommissionPlans)
			r.Post("/commission-plans", siteH.CreateCommissionPlan)
			r.Get("/distributors", siteH.ListDistributors)
			r.Get("/orders", siteH.ListOrders)
			r.Patch("/orders/{id}/status", siteH.UpdateOrderStatus)
			r.Get("/payouts", siteH.ListPayouts)
			r.Patch("/payouts/{id}", siteH.ProcessPayout)
			r.Get("/referral-tree", siteH.ReferralTree)
			r.Get("/leaderboard", siteH.Leaderboard)
			r.Patch("/settings", siteH.UpdateSettings)
		})

		// Super Admin Portal Endpoints
		r.Route("/admin", func(r chi.Router) {
			r.Use(middleware.JWTAuth(cfg.JWTSecret))
			r.Use(middleware.RequireRole(domain.RoleSuperAdmin))
			r.Get("/tenants", adminH.ListTenants)
			r.Post("/tenants", adminH.CreateTenant)
			r.Patch("/tenants/{id}", adminH.UpdateTenant)
			r.Patch("/tenants/{id}/profit-share", adminH.UpdateProfitShare)
			r.Post("/tenants/{id}/rotate-keys", adminH.RotateKeys)
			r.Get("/analytics", adminH.Analytics)
			r.Get("/revenue-ledger", adminH.RevenueLedger)
			r.Get("/audit-logs", adminH.AuditLogs)
			r.Get("/referral-tree", adminH.ReferralTree)
			r.Get("/leaderboard", adminH.Leaderboard)
		})
	})

	server := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           r,
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	serverErrors := make(chan error, 1)
	go func() {
		log.Printf("ref-api listening on :%s", cfg.Port)
		serverErrors <- server.ListenAndServe()
	}()

	shutdownSignals := make(chan os.Signal, 1)
	signal.Notify(shutdownSignals, os.Interrupt, syscall.SIGTERM)
	defer signal.Stop(shutdownSignals)

	select {
	case sig := <-shutdownSignals:
		log.Printf("received %s; shutting down", sig)
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
		defer cancel()
		if err := server.Shutdown(shutdownCtx); err != nil {
			log.Printf("graceful shutdown failed: %v", err)
			_ = server.Close()
		}
	case err := <-serverErrors:
		if err != nil && err != http.ErrServerClosed {
			log.Fatalf("server stopped: %v", err)
		}
	}
}

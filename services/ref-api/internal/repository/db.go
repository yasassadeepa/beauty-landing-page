package repository

import (
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strings"

	"github.com/google/uuid"
	"github.com/kiyona/ref-api/internal/auth"
	"github.com/kiyona/ref-api/internal/domain"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

func ConnectDB(databaseURL string) (*gorm.DB, error) {
	db, err := gorm.Open(postgres.Open(databaseURL), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Warn),
	})
	if err != nil {
		return nil, err
	}
	return db, nil
}

func RunMigrations(db *gorm.DB, migrationsDir string) error {
	entries, err := os.ReadDir(migrationsDir)
	if err != nil {
		return fmt.Errorf("read migrations dir: %w", err)
	}
	var files []string
	for _, e := range entries {
		if !e.IsDir() && strings.HasSuffix(e.Name(), ".sql") {
			files = append(files, e.Name())
		}
	}
	sort.Strings(files)

	for _, name := range files {
		sqlBytes, err := os.ReadFile(filepath.Join(migrationsDir, name))
		if err != nil {
			return fmt.Errorf("read migration %s: %w", name, err)
		}
		if err := db.Exec(string(sqlBytes)).Error; err != nil {
			return fmt.Errorf("exec migration %s: %w", name, err)
		}
	}
	return nil
}

func SeedDemoUsers(db *gorm.DB) error {
	kiyonaTenantID := uuid.MustParse("11111111-1111-1111-1111-111111111111")

	seedUser := func(email, password, fullName, role string, tenantID *uuid.UUID) (uuid.UUID, error) {
		var existing domain.User
		if err := db.Where("email = ?", email).First(&existing).Error; err == nil {
			return existing.ID, nil
		}
		hash, err := auth.HashPassword(password)
		if err != nil {
			return uuid.Nil, err
		}
		u := domain.User{
			ID:           uuid.New(),
			TenantID:     tenantID,
			Email:        email,
			PasswordHash: hash,
			FullName:     fullName,
			Role:         role,
			Status:       "ACTIVE",
		}
		if err := db.Create(&u).Error; err != nil {
			return uuid.Nil, err
		}
		return u.ID, nil
	}

	// 1. Super Admin
	if _, err := seedUser("superadmin@refsystem.io", "Admin@123", "Platform Super Admin", domain.RoleSuperAdmin, nil); err != nil {
		return err
	}
	// 2. Kiyona Brand Admin / Site Owner
	if _, err := seedUser("brand@kiyona.lk", "Brand@123", "JS Enterprises (Kiyona Admin)", domain.RoleSiteOwner, &kiyonaTenantID); err != nil {
		return err
	}
	// 3. Demo Distributor
	distUserID, err := seedUser("distributor@kiyona.lk", "Dist@123", "Nimali Perera", domain.RoleDistributor, &kiyonaTenantID)
	if err != nil {
		return err
	}

	// Seed a 6-level demo distributor chain if none exist yet
	var count int64
	db.Model(&domain.Distributor{}).Where("tenant_id = ?", kiyonaTenantID).Count(&count)
	if count == 0 {
		chain := []struct {
			code string
			name string
			nic  string
			uid  *uuid.UUID
		}{
			{"KIY-ROOT01", "Kavindi Silva (L6 Top)", "905123456V", nil},
			{"KIY-UPL002", "Tharushi Fernando (L5)", "915234567V", nil},
			{"KIY-UPL003", "Dilani Jayawardena (L4)", "925345678V", nil},
			{"KIY-UPL004", "Sanduni Wickramasinghe (L3)", "935456789V", nil},
			{"KIY-UPL005", "Amaya Rajapaksa (L2)", "945567890V", nil},
			{"KIY-NIM1001", "Nimali Perera (L1 Demo)", "955678901V", &distUserID},
		}
		var parentID *uuid.UUID
		var parentCode string
		for _, item := range chain {
			d := domain.Distributor{
				ID:                  uuid.New(),
				TenantID:            kiyonaTenantID,
				UserID:              item.uid,
				DistributorCode:     item.code,
				ParentDistributorID: parentID,
				ReferredByCode:      parentCode,
				FullName:            item.name,
				Address:             "Colombo, Sri Lanka",
				NIC:                 item.nic,
				ContactNumber:       "+94 77 123 4567",
				Email:               strings.ToLower(item.code) + "@kiyona.lk",
				KYCStatus:           "VERIFIED",
				Status:              "ACTIVE",
			}
			if err := db.Create(&d).Error; err != nil {
				return err
			}
			idCopy := d.ID
			parentID = &idCopy
			parentCode = d.DistributorCode
		}
	}

	return nil
}


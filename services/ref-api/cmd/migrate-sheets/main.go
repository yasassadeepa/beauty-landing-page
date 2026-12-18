package main

import (
	"encoding/csv"
	"encoding/json"
	"flag"
	"io"
	"log"
	"os"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/kiyona/ref-api/internal/config"
	"github.com/kiyona/ref-api/internal/domain"
	"github.com/kiyona/ref-api/internal/repository"
	"github.com/kiyona/ref-api/internal/service"
)

type SheetRecord struct {
	RecordType    string `json:"recordType"`
	DistributorID string `json:"distributorId"`
	ReferredBy    string `json:"referredBy"`
	Name          string `json:"name"`
	Address       string `json:"address"`
	NIC           string `json:"nic"`
	ContactNumber string `json:"contactNumber"`
	Email         string `json:"email"`
	Password      string `json:"password"`
	LandingURL    string `json:"landingUrl"`
	UserAgent     string `json:"userAgent"`
	SubmittedAt   string `json:"submittedAt"`
	VisitedAt     string `json:"visitedAt"`
}

func main() {
	filePath := flag.String("file", "", "Path to exported Google Sheets JSON or CSV file")
	siteID := flag.String("site", "kiyona", "Target tenant site_id")
	outCreds := flag.String("out", "migrated_credentials.csv", "Output CSV path for generated distributor login credentials")
	clean := flag.Bool("clean", false, "Clean existing distributors (and DISTRIBUTOR users) for this tenant before importing")
	flag.Parse()

	if *filePath == "" {
		log.Fatal("usage: migrate-sheets -file=<path-to-export.json|csv> [-site=kiyona] [-out=migrated_credentials.csv]")
	}

	cfg := config.Load()
	db, err := repository.ConnectDB(cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("connect db: %v", err)
	}
	if err := repository.RunMigrations(db, "./migrations"); err != nil {
		log.Fatalf("run migrations: %v", err)
	}

	var tenant domain.Tenant
	if err := db.Where("site_id = ?", *siteID).First(&tenant).Error; err != nil {
		log.Fatalf("tenant %q not found: %v", *siteID, err)
	}

	if *clean {
		log.Printf("Cleaning existing distributors and DISTRIBUTOR user accounts for tenant %q...", tenant.SiteID)
		db.Where("tenant_id = ?", tenant.ID).Delete(&domain.Distributor{})
		db.Where("tenant_id = ? AND role = ?", tenant.ID, domain.RoleDistributor).Delete(&domain.User{})
	}

	records, err := loadRecords(*filePath)
	if err != nil {
		log.Fatalf("load records: %v", err)
	}

	type credRow struct {
		distributorID string
		name          string
		email         string
		tempPassword  string
	}
	var exportedCreds []credRow

	// Pass 1: Insert all distributor_registration records preserving exact distributor_code
	distCount := 0
	for _, r := range records {
		if r.RecordType != "" && r.RecordType != "distributor_registration" {
			continue
		}
		if r.DistributorID == "" || r.Name == "" {
			continue
		}
		var existing domain.Distributor
		if err := db.Where("tenant_id = ? AND distributor_code = ?", tenant.ID, r.DistributorID).First(&existing).Error; err == nil {
			continue
		}
		out, err := service.RegisterDistributor(db, service.RegisterDistributorInput{
			TenantID:        tenant.ID,
			DistributorCode: r.DistributorID,
			ReferredByCode:  r.ReferredBy,
			FullName:        r.Name,
			Address:         r.Address,
			NIC:             r.NIC,
			ContactNumber:   r.ContactNumber,
			Email:           r.Email,
			Password:        r.Password,
		})
		if err != nil {
			log.Printf("skip distributor %s: %v", r.DistributorID, err)
			continue
		}
		if out.UserCreated && out.Distributor.Email != "" {
			pwd := out.GeneratedPass
			if pwd == "" {
				pwd = "(provided in import)"
			}
			exportedCreds = append(exportedCreds, credRow{
				distributorID: out.Distributor.DistributorCode,
				name:          out.Distributor.FullName,
				email:         out.Distributor.Email,
				tempPassword:  pwd,
			})
		}
		distCount++
	}

	// Pass 2: Link any parent_distributor_id that might have been registered later in the file
	var allDists []domain.Distributor
	db.Where("tenant_id = ? AND referred_by_code != '' AND parent_distributor_id IS NULL", tenant.ID).Find(&allDists)
	for _, d := range allDists {
		var parent domain.Distributor
		if err := db.Where("tenant_id = ? AND distributor_code = ?", tenant.ID, d.ReferredByCode).First(&parent).Error; err == nil {
			pID := parent.ID
			db.Model(&d).Update("parent_distributor_id", &pID)
		}
	}

	// Pass 3: Import referral_visit records
	visitCount := 0
	for _, r := range records {
		if r.RecordType != "referral_visit" || r.ReferredBy == "" {
			continue
		}
		var distID *uuid.UUID
		var d domain.Distributor
		if err := db.Where("tenant_id = ? AND distributor_code = ?", tenant.ID, r.ReferredBy).First(&d).Error; err == nil {
			distID = &d.ID
		}
		ts := time.Now()
		if parsed, err := time.Parse(time.RFC3339, r.VisitedAt); err == nil {
			ts = parsed
		}
		db.Create(&domain.ReferralVisit{
			ID:             uuid.New(),
			TenantID:       tenant.ID,
			DistributorID:  distID,
			ReferredByCode: r.ReferredBy,
			LandingURL:     r.LandingURL,
			UserAgent:      r.UserAgent,
			VisitedAt:      ts,
		})
		visitCount++
	}

	// Write migrated_credentials.csv
	if len(exportedCreds) > 0 {
		cf, err := os.Create(*outCreds)
		if err != nil {
			log.Fatalf("create %s: %v", *outCreds, err)
		}
		cw := csv.NewWriter(cf)
		_ = cw.Write([]string{"distributor_id", "name", "email", "temporary_password"})
		for _, c := range exportedCreds {
			_ = cw.Write([]string{c.distributorID, c.name, c.email, c.tempPassword})
		}
		cw.Flush()
		_ = cf.Close()
		log.Printf("Exported %d distributor credentials to %s", len(exportedCreds), *outCreds)
	}

	log.Printf("Migration complete for site %q: imported %d distributors and %d referral visits.", tenant.SiteID, distCount, visitCount)
}

func loadRecords(path string) ([]SheetRecord, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer f.Close()

	if strings.HasSuffix(strings.ToLower(path), ".json") {
		var out []SheetRecord
		if err := json.NewDecoder(f).Decode(&out); err != nil {
			return nil, err
		}
		return out, nil
	}

	r := csv.NewReader(f)
	headers, err := r.Read()
	if err != nil {
		return nil, err
	}
	idx := map[string]int{}
	for i, h := range headers {
		idx[strings.TrimSpace(h)] = i
	}
	get := func(row []string, keys ...string) string {
		for _, key := range keys {
			if i, ok := idx[key]; ok && i < len(row) {
				if val := strings.TrimSpace(row[i]); val != "" {
					return val
				}
			}
		}
		return ""
	}

	var out []SheetRecord
	for {
		row, err := r.Read()
		if err == io.EOF {
			break
		}
		if err != nil {
			return nil, err
		}
		out = append(out, SheetRecord{
			RecordType:    get(row, "recordType", "Record Type"),
			DistributorID: get(row, "distributorId", "ID"),
			ReferredBy:    get(row, "referredBy", "Head"),
			Name:          get(row, "name", "Name"),
			Address:       get(row, "address", "Address"),
			NIC:           get(row, "nic", "NIC"),
			ContactNumber: get(row, "contactNumber", "Contact Number"),
			Email:         get(row, "email", "Email"),
			Password:      get(row, "password", "Password"),
			LandingURL:    get(row, "landingUrl", "Ref Link"),
			UserAgent:     get(row, "userAgent"),
			SubmittedAt:   get(row, "submittedAt", "Submitted At"),
			VisitedAt:     get(row, "visitedAt"),
		})
	}
	return out, nil
}

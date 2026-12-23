package service

import (
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"math/big"
	"strings"
	"time"
	"unicode"

	"github.com/google/uuid"
	"github.com/kiyona/ref-api/internal/auth"
	"github.com/kiyona/ref-api/internal/domain"
	"github.com/shopspring/decimal"
	"gorm.io/gorm"
)

type RegisterDistributorInput struct {
	TenantID        uuid.UUID
	FullName        string
	Address         string
	NIC             string
	ContactNumber   string
	Email           string
	Password        string
	ReferredByCode  string
	DistributorCode string // optional (used by migrate-sheets)
}

type RegisterDistributorOutput struct {
	Distributor   domain.Distributor `json:"distributor"`
	GeneratedPass string             `json:"generatedPassword,omitempty"`
	UserCreated   bool               `json:"userCreated"`
}

type DownlineNode struct {
	ID                  uuid.UUID       `json:"id"`
	DistributorCode     string          `json:"distributorCode"`
	ParentDistributorID *uuid.UUID      `json:"parentDistributorId,omitempty"`
	ReferredByCode      string          `json:"referredByCode"`
	FullName            string          `json:"fullName"`
	Email               string          `json:"email"`
	ContactNumber       string          `json:"contactNumber"`
	KYCStatus           string          `json:"kycStatus"`
	Status              string          `json:"status"`
	Layer               int             `json:"layer"`
	JoinedAt            time.Time       `json:"joinedAt"`
	PersonalSales       decimal.Decimal `json:"personalSales"`
	CommissionsEarned   decimal.Decimal `json:"commissionsEarned"`
	OverrideEarned      decimal.Decimal `json:"overrideEarned"`
	OrderCount          int64           `json:"orderCount"`
}

type LeaderboardEntry struct {
	Rank              int             `json:"rank"`
	DistributorID     uuid.UUID       `json:"distributorId"`
	DistributorCode   string          `json:"distributorCode"`
	FullName          string          `json:"fullName"`
	TenantSiteID      string          `json:"tenantSiteId"`
	KYCStatus         string          `json:"kycStatus"`
	OrderCount        int64           `json:"orderCount"`
	BusinessValue     decimal.Decimal `json:"businessValue"`
	CommissionsEarned decimal.Decimal `json:"commissionsEarned"`
	DownlineCount     int64           `json:"downlineCount"`
}

func GenerateDistributorCode(name string) string {
	var letters []rune
	for _, r := range strings.ToUpper(name) {
		if unicode.IsLetter(r) {
			letters = append(letters, r)
			if len(letters) == 3 {
				break
			}
		}
	}
	for len(letters) < 3 {
		letters = append(letters, 'K')
	}
	n, _ := rand.Int(rand.Reader, big.NewInt(9000))
	return fmt.Sprintf("KIY-%s%04d", string(letters), 1000+n.Int64())
}

func RegisterDistributor(db *gorm.DB, in RegisterDistributorInput) (*RegisterDistributorOutput, error) {
	var out RegisterDistributorOutput
	err := db.Transaction(func(tx *gorm.DB) error {
		email := strings.TrimSpace(strings.ToLower(in.Email))
		nic := strings.TrimSpace(strings.ToUpper(in.NIC))
		contact := strings.TrimSpace(in.ContactNumber)

		var parentID *uuid.UUID
		refCode := strings.TrimSpace(in.ReferredByCode)
		if refCode != "" {
			var parent domain.Distributor
			if err := tx.Where("tenant_id = ? AND distributor_code = ?", in.TenantID, refCode).First(&parent).Error; err == nil {
				parentID = &parent.ID
			}
		}

		// Prevent duplicate accounts by Email, NIC, or Contact Number within the tenant
		var existingDup domain.Distributor
		if email != "" {
			if err := tx.Where("tenant_id = ? AND LOWER(TRIM(email)) = ?", in.TenantID, email).First(&existingDup).Error; err == nil {
				canRelink := existingDup.ParentDistributorID == nil &&
					strings.TrimSpace(existingDup.ReferredByCode) == "" &&
					parentID != nil &&
					!strings.EqualFold(strings.TrimSpace(existingDup.Email), "thinkbigpositive@gmail.com") &&
					((nic != "" && strings.EqualFold(strings.TrimSpace(existingDup.NIC), nic)) ||
						(contact != "" && strings.TrimSpace(existingDup.ContactNumber) == contact))

				if canRelink {
					existingDup.ParentDistributorID = parentID
					existingDup.ReferredByCode = refCode
					if strings.TrimSpace(in.FullName) != "" {
						existingDup.FullName = strings.TrimSpace(in.FullName)
					}
					if strings.TrimSpace(in.Address) != "" {
						existingDup.Address = strings.TrimSpace(in.Address)
					}
					if nic != "" {
						existingDup.NIC = strings.TrimSpace(in.NIC)
					}
					if contact != "" {
						existingDup.ContactNumber = contact
					}
					if err := tx.Save(&existingDup).Error; err != nil {
						return err
					}
					out = RegisterDistributorOutput{
						Distributor: existingDup,
					}
					return nil
				}
				return fmt.Errorf("a distributor with email %q already exists (%s)", email, existingDup.DistributorCode)
			}
		}
		if nic != "" {
			if err := tx.Where("tenant_id = ? AND UPPER(TRIM(nic)) = ?", in.TenantID, nic).First(&existingDup).Error; err == nil {
				return fmt.Errorf("a distributor with NIC %q already exists (%s)", nic, existingDup.DistributorCode)
			}
		}
		if contact != "" {
			if err := tx.Where("tenant_id = ? AND TRIM(contact_number) = ?", in.TenantID, contact).First(&existingDup).Error; err == nil {
				return fmt.Errorf("a distributor with contact number %q already exists (%s)", contact, existingDup.DistributorCode)
			}
		}

		code := strings.TrimSpace(in.DistributorCode)
		if code == "" {
			for i := 0; i < 5; i++ {
				candidate := GenerateDistributorCode(in.FullName)
				var count int64
				tx.Model(&domain.Distributor{}).Where("tenant_id = ? AND distributor_code = ?", in.TenantID, candidate).Count(&count)
				if count == 0 {
					code = candidate
					break
				}
			}
			if code == "" {
				code = fmt.Sprintf("KIY-%s", strings.ToUpper(uuid.New().String()[:7]))
			}
		}

		var userID *uuid.UUID
		var genPass string
		var userCreated bool
		if email != "" {
			var existingUser domain.User
			if err := tx.Where("email = ?", email).First(&existingUser).Error; err == nil {
				if existingUser.Role != domain.RoleDistributor {
					return fmt.Errorf("an account with email %q already exists and is not a distributor", email)
				}
				userID = &existingUser.ID
			} else if errors.Is(err, gorm.ErrRecordNotFound) {
				pass := strings.TrimSpace(in.Password)
				if pass == "" {
					rb := make([]byte, 3)
					_, _ = rand.Read(rb)
					genPass = "Kiyona@" + strings.ToUpper(hex.EncodeToString(rb))
					pass = genPass
				}
				hash, err := auth.HashPassword(pass)
				if err != nil {
					return err
				}
				u := domain.User{
					ID:           uuid.New(),
					TenantID:     &in.TenantID,
					Email:        email,
					PasswordHash: hash,
					FullName:     strings.TrimSpace(in.FullName),
					Role:         domain.RoleDistributor,
					Status:       "ACTIVE",
				}
				if err := tx.Create(&u).Error; err != nil {
					return err
				}
				userID = &u.ID
				userCreated = true
			}
		}

		dist := domain.Distributor{
			ID:                  uuid.New(),
			TenantID:            in.TenantID,
			UserID:              userID,
			DistributorCode:     code,
			ParentDistributorID: parentID,
			ReferredByCode:      refCode,
			FullName:            strings.TrimSpace(in.FullName),
			Address:             strings.TrimSpace(in.Address),
			NIC:                 strings.TrimSpace(in.NIC),
			ContactNumber:       strings.TrimSpace(in.ContactNumber),
			Email:               email,
			KYCStatus:           "PENDING",
			Status:              "ACTIVE",
			JoinedAt:            time.Now(),
		}
		if err := tx.Create(&dist).Error; err != nil {
			return err
		}

		out = RegisterDistributorOutput{
			Distributor:   dist,
			GeneratedPass: genPass,
			UserCreated:   userCreated,
		}
		return nil
	})
	if err != nil {
		return nil, err
	}
	return &out, nil
}

// GetUplineChain uses a PostgreSQL Recursive CTE to fetch the upline chain from L1 (direct) up to maxLayers.
func GetUplineChain(db *gorm.DB, tenantID, directDistributorID uuid.UUID, maxLayers int) ([]domain.Distributor, error) {
	type row struct {
		domain.Distributor
		Depth int `gorm:"column:depth"`
	}
	var rows []row
	query := `
		WITH RECURSIVE upline AS (
			SELECT d.*, 1 AS depth, ARRAY[d.id] AS path
			FROM distributors d
			WHERE d.id = ? AND d.tenant_id = ?
			UNION ALL
			SELECT p.*, u.depth + 1 AS depth, u.path || p.id
			FROM distributors p
			INNER JOIN upline u ON u.parent_distributor_id = p.id
			WHERE u.depth < ? AND NOT (p.id = ANY(u.path))
		)
		SELECT * FROM upline ORDER BY depth ASC;
	`
	if err := db.Raw(query, directDistributorID, tenantID, maxLayers).Scan(&rows).Error; err != nil {
		return nil, err
	}
	out := make([]domain.Distributor, len(rows))
	for i, r := range rows {
		out[i] = r.Distributor
	}
	return out, nil
}

// GetDownlineTree uses a PostgreSQL Recursive CTE to fetch downline recruits (L1..L6 relative to root).
func GetDownlineTree(db *gorm.DB, tenantID, rootDistributorID uuid.UUID, maxDepth int) ([]DownlineNode, error) {
	var nodes []DownlineNode
	query := `
		WITH RECURSIVE downline AS (
			SELECT d.id, d.distributor_code, d.parent_distributor_id, d.referred_by_code, d.full_name, d.email,
			       d.contact_number, d.kyc_status, d.status, 1 AS layer, d.joined_at, ARRAY[d.id] AS path
			FROM distributors d
			WHERE d.parent_distributor_id = ? AND d.tenant_id = ?
			UNION ALL
			SELECT c.id, c.distributor_code, c.parent_distributor_id, c.referred_by_code, c.full_name, c.email,
			       c.contact_number, c.kyc_status, c.status, dl.layer + 1 AS layer, c.joined_at, dl.path || c.id
			FROM distributors c
			INNER JOIN downline dl ON c.parent_distributor_id = dl.id
			WHERE dl.layer < ? AND NOT (c.id = ANY(dl.path))
		)
		SELECT dl.id, dl.distributor_code, dl.parent_distributor_id, dl.referred_by_code, dl.full_name, dl.email,
		       dl.contact_number, dl.kyc_status, dl.status, dl.layer, dl.joined_at,
		       COALESCE((SELECT SUM(o.total_market_revenue) FROM orders o WHERE o.direct_distributor_id = dl.id AND o.status NOT IN ('ORDER_CANCELLED','RETURNED')), 0) AS personal_sales,
		       COALESCE((SELECT COUNT(*) FROM orders o WHERE o.direct_distributor_id = dl.id AND o.status NOT IN ('ORDER_CANCELLED','RETURNED')), 0) AS order_count,
		       COALESCE((SELECT SUM(le.amount) FROM ledger_entries le WHERE le.distributor_id = dl.id AND le.status != 'VOIDED' AND le.entry_type = 'COMMISSION_CREDIT'), 0) AS commissions_earned,
		       COALESCE((SELECT SUM(le.amount) FROM ledger_entries le WHERE le.distributor_id = ? AND le.status != 'VOIDED' AND le.entry_type = 'COMMISSION_CREDIT' AND le.order_id IN (SELECT id FROM orders WHERE direct_distributor_id = dl.id)), 0) AS override_earned
		FROM downline dl
		ORDER BY dl.layer ASC, dl.joined_at DESC;
	`
	if err := db.Raw(query, rootDistributorID, tenantID, maxDepth, rootDistributorID).Scan(&nodes).Error; err != nil {
		return nil, err
	}
	return nodes, nil
}

// GetTenantReferralTree returns all distributors in a tenant with their personal sales, order count, and commissions earned.
func GetTenantReferralTree(db *gorm.DB, tenantID uuid.UUID) ([]DownlineNode, error) {
	var nodes []DownlineNode
	query := `
		WITH RECURSIVE tree AS (
			SELECT d.id, d.distributor_code, d.parent_distributor_id, d.referred_by_code, d.full_name, d.email,
			       d.contact_number, d.kyc_status, d.status, 0 AS layer, d.joined_at, ARRAY[d.id] AS path
			FROM distributors d
			WHERE d.tenant_id = ? AND d.parent_distributor_id IS NULL
			UNION ALL
			SELECT c.id, c.distributor_code, c.parent_distributor_id, c.referred_by_code, c.full_name, c.email,
			       c.contact_number, c.kyc_status, c.status, t.layer + 1 AS layer, c.joined_at, t.path || c.id
			FROM distributors c
			INNER JOIN tree t ON c.parent_distributor_id = t.id
			WHERE t.layer < 20 AND NOT (c.id = ANY(t.path))
		)
		SELECT t.id, t.distributor_code, t.parent_distributor_id, t.referred_by_code, t.full_name, t.email,
		       t.contact_number, t.kyc_status, t.status, t.layer, t.joined_at,
		       COALESCE((SELECT SUM(o.total_market_revenue) FROM orders o WHERE o.direct_distributor_id = t.id AND o.status NOT IN ('ORDER_CANCELLED','RETURNED')), 0) AS personal_sales,
		       COALESCE((SELECT COUNT(*) FROM orders o WHERE o.direct_distributor_id = t.id AND o.status NOT IN ('ORDER_CANCELLED','RETURNED')), 0) AS order_count,
		       COALESCE((SELECT SUM(le.amount) FROM ledger_entries le WHERE le.distributor_id = t.id AND le.status != 'VOIDED' AND le.entry_type = 'COMMISSION_CREDIT'), 0) AS commissions_earned,
		       0 AS override_earned
		FROM tree t
		ORDER BY t.layer ASC, t.joined_at ASC;
	`
	if err := db.Raw(query, tenantID).Scan(&nodes).Error; err != nil {
		return nil, err
	}
	return nodes, nil
}

// GetLeaderboard returns ranked distributors by business value & commissions earned.
func GetLeaderboard(db *gorm.DB, tenantID *uuid.UUID, period string) ([]LeaderboardEntry, error) {
	var sinceClauseOrder string
	var sinceClauseLedger string
	switch period {
	case "7d":
		sinceClauseOrder = " AND o.placed_at >= NOW() - INTERVAL '7 days'"
		sinceClauseLedger = " AND le.created_at >= NOW() - INTERVAL '7 days'"
	case "30d":
		sinceClauseOrder = " AND o.placed_at >= NOW() - INTERVAL '30 days'"
		sinceClauseLedger = " AND le.created_at >= NOW() - INTERVAL '30 days'"
	}

	tenantFilter := ""
	var args []interface{}
	if tenantID != nil {
		tenantFilter = "WHERE d.tenant_id = ?"
		args = append(args, *tenantID)
	}

	query := fmt.Sprintf(`
		SELECT
			d.id AS distributor_id,
			d.distributor_code,
			d.full_name,
			t.site_id AS tenant_site_id,
			d.kyc_status,
			COALESCE((SELECT COUNT(*) FROM orders o WHERE o.direct_distributor_id = d.id AND o.status NOT IN ('ORDER_CANCELLED','RETURNED') %s), 0) AS order_count,
			COALESCE((SELECT SUM(o.total_market_revenue) FROM orders o WHERE o.direct_distributor_id = d.id AND o.status NOT IN ('ORDER_CANCELLED','RETURNED') %s), 0) AS business_value,
			COALESCE((SELECT SUM(le.amount) FROM ledger_entries le WHERE le.distributor_id = d.id AND le.status != 'VOIDED' AND le.entry_type = 'COMMISSION_CREDIT' %s), 0) AS commissions_earned,
			COALESCE((SELECT COUNT(*) FROM distributors c WHERE c.parent_distributor_id = d.id), 0) AS downline_count
		FROM distributors d
		INNER JOIN tenants t ON t.id = d.tenant_id
		%s
		ORDER BY business_value DESC, commissions_earned DESC, downline_count DESC, d.joined_at ASC
		LIMIT 100;
	`, sinceClauseOrder, sinceClauseOrder, sinceClauseLedger, tenantFilter)

	var rows []LeaderboardEntry
	if err := db.Raw(query, args...).Scan(&rows).Error; err != nil {
		return nil, err
	}
	for i := range rows {
		rows[i].Rank = i + 1
	}
	return rows, nil
}

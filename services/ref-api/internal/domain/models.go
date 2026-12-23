package domain

import (
	"database/sql/driver"
	"encoding/json"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/shopspring/decimal"
)

// Roles
const (
	RoleSuperAdmin  = "SUPER_ADMIN"
	RoleSiteOwner   = "SITE_OWNER"
	RoleDistributor = "DISTRIBUTOR"
	RoleCustomer    = "CUSTOMER"
)

// Order Statuses
const (
	OrderStatusPlaced        = "ORDER_PLACED"
	OrderStatusConfirmed     = "CONFIRMED"
	OrderStatusShipped       = "SHIPPED"
	OrderStatusDeliveredPaid = "ORDER_DELIVERED_PAID"
	OrderStatusCancelled     = "ORDER_CANCELLED"
	OrderStatusReturned      = "RETURNED"
)

// Ledger Constants
const (
	BeneficiaryDistributor = "DISTRIBUTOR"
	BeneficiaryBrandAdmin  = "BRAND_ADMIN"
	BeneficiarySuperAdmin  = "SUPER_ADMIN"

	LedgerTypeCommissionCredit      = "COMMISSION_CREDIT"
	LedgerTypeBrandProfitCredit     = "BRAND_PROFIT_CREDIT"
	LedgerTypeSuperAdminShareCredit = "SUPER_ADMIN_SHARE_CREDIT"
	LedgerTypeClawbackDebit         = "CLAWBACK_DEBIT"
	LedgerTypePayoutDebit           = "PAYOUT_DEBIT"

	LedgerStatusPending = "PENDING"
	LedgerStatusCleared = "CLEARED"
	LedgerStatusVoided  = "VOIDED"
)

// Commission Plan Rules
const (
	CalcBaseMarketPrice  = "MARKET_PRICE"
	CalcBaseProfitMargin = "PROFIT_MARGIN"
	CalcBaseNetRevenue   = "NET_REVENUE"

	MissingUplineRetained   = "RETAINED_BY_BRAND_ADMIN"
	MissingUplineCompressed = "DYNAMIC_COMPRESSION"
)

type LayerConfig struct {
	Layer int             `json:"layer"`
	Pct   decimal.Decimal `json:"pct"`
	Label string          `json:"label"`
}

type LayerConfigList []LayerConfig

func (l LayerConfigList) Value() (driver.Value, error) {
	b, err := json.Marshal(l)
	return string(b), err
}

func (l *LayerConfigList) Scan(value interface{}) error {
	if value == nil {
		*l = nil
		return nil
	}
	var bytes []byte
	switch v := value.(type) {
	case []byte:
		bytes = v
	case string:
		bytes = []byte(v)
	default:
		return errors.New("failed to scan LayerConfigList")
	}
	return json.Unmarshal(bytes, l)
}

type Tenant struct {
	ID                     uuid.UUID       `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	SiteID                 string          `gorm:"uniqueIndex;size:64;not null" json:"siteId"`
	Name                   string          `gorm:"size:255;not null" json:"name"`
	Domain                 string          `gorm:"size:255" json:"domain"`
	PublicAPIKey           string          `gorm:"uniqueIndex;size:128;not null" json:"publicApiKey"`
	SecretWebhookKey       string          `gorm:"size:128;not null" json:"secretWebhookKey,omitempty"`
	WebhookURL             string          `gorm:"size:512" json:"webhookUrl"`
	PlatformProfitSharePct decimal.Decimal `gorm:"type:numeric(5,2);not null;default:10.00" json:"platformProfitSharePct"`
	DeliveryCharge         decimal.Decimal `gorm:"type:numeric(14,2);not null;default:0.00" json:"deliveryCharge"`
	Status                 string          `gorm:"size:32;not null;default:ACTIVE" json:"status"`
	CreatedAt              time.Time       `json:"createdAt"`
	UpdatedAt              time.Time       `json:"updatedAt"`
}

type User struct {
	ID                  uuid.UUID  `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	TenantID            *uuid.UUID `gorm:"type:uuid" json:"tenantId,omitempty"`
	Email               string     `gorm:"uniqueIndex;size:255;not null" json:"email"`
	PasswordHash        string     `gorm:"size:255;not null" json:"-"`
	FullName            string     `gorm:"size:255;not null" json:"fullName"`
	Phone               string     `gorm:"size:64" json:"phone"`
	Address             string     `gorm:"type:text" json:"address"`
	ReferredByCode      string     `gorm:"size:64" json:"referredByCode"`
	DirectDistributorID *uuid.UUID `gorm:"type:uuid" json:"directDistributorId,omitempty"`
	ReferredAt          *time.Time `json:"referredAt,omitempty"`
	Role                string     `gorm:"size:32;not null" json:"role"`
	Status              string     `gorm:"size:32;not null;default:ACTIVE" json:"status"`
	CreatedAt           time.Time  `json:"createdAt"`
	UpdatedAt           time.Time  `json:"updatedAt"`
}

type Distributor struct {
	ID                  uuid.UUID  `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	TenantID            uuid.UUID  `gorm:"type:uuid;not null" json:"tenantId"`
	UserID              *uuid.UUID `gorm:"type:uuid" json:"userId,omitempty"`
	DistributorCode     string     `gorm:"size:64;not null" json:"distributorCode"`
	ParentDistributorID *uuid.UUID `gorm:"type:uuid" json:"parentDistributorId,omitempty"`
	ReferredByCode      string     `gorm:"size:64" json:"referredByCode"`
	FullName            string     `gorm:"size:255;not null" json:"fullName"`
	Address             string     `gorm:"type:text" json:"address"`
	NIC                 string     `gorm:"size:64" json:"nic"`
	ContactNumber       string     `gorm:"size:64" json:"contactNumber"`
	Email               string     `gorm:"size:255" json:"email"`
	KYCStatus           string     `gorm:"size:32;not null;default:PENDING" json:"kycStatus"`
	Status              string     `gorm:"size:32;not null;default:ACTIVE" json:"status"`
	BankName            string     `gorm:"size:128" json:"bankName"`
	BankAccountNumber   string     `gorm:"size:64" json:"bankAccountNumber"`
	BankAccountHolder   string     `gorm:"size:128" json:"bankAccountHolder"`
	BankBranch          string     `gorm:"size:128" json:"bankBranch"`
	JoinedAt            time.Time  `json:"joinedAt"`
	CreatedAt           time.Time  `json:"createdAt"`
	UpdatedAt           time.Time  `json:"updatedAt"`
}

type Product struct {
	ID                        uuid.UUID       `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	TenantID                  uuid.UUID       `gorm:"type:uuid;not null" json:"tenantId"`
	SKU                       string          `gorm:"size:128;not null" json:"sku"`
	Name                      string          `gorm:"size:255;not null" json:"name"`
	FullName                  string          `gorm:"size:255" json:"fullName"`
	Category                  string          `gorm:"size:128" json:"category"`
	Volume                    string          `gorm:"size:64" json:"volume"`
	CostPrice                 decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"costPrice"`
	WholesaleJSPrice          decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"wholesaleJsPrice"`
	CommissionableMarketPrice decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"commissionableMarketPrice"`
	StorefrontRetailPrice     decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"storefrontRetailPrice"`
	ImageURL                  string          `gorm:"type:text" json:"imageUrl"`
	IsActive                  bool            `gorm:"not null;default:true" json:"isActive"`
	CreatedAt                 time.Time       `json:"createdAt"`
	UpdatedAt                 time.Time       `json:"updatedAt"`
}

type CommissionPlan struct {
	ID                uuid.UUID       `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	TenantID          uuid.UUID       `gorm:"type:uuid;not null" json:"tenantId"`
	Name              string          `gorm:"size:255;not null" json:"name"`
	Version           int             `gorm:"not null;default:1" json:"version"`
	CalculationBase   string          `gorm:"size:32;not null;default:MARKET_PRICE" json:"calculationBase"`
	MissingUplineRule string          `gorm:"size:64;not null;default:RETAINED_BY_BRAND_ADMIN" json:"missingUplineRule"`
	MaxLayers         int             `gorm:"not null;default:6" json:"maxLayers"`
	LayerPercentages  LayerConfigList `gorm:"type:jsonb;not null" json:"layerPercentages"`
	IsActive          bool            `gorm:"not null;default:true" json:"isActive"`
	CreatedAt         time.Time       `json:"createdAt"`
	UpdatedAt         time.Time       `json:"updatedAt"`
}

type ReferralVisit struct {
	ID             uuid.UUID  `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	TenantID       uuid.UUID  `gorm:"type:uuid;not null" json:"tenantId"`
	DistributorID  *uuid.UUID `gorm:"type:uuid" json:"distributorId,omitempty"`
	ReferredByCode string     `gorm:"size:64;not null" json:"referredByCode"`
	LandingURL     string     `gorm:"type:text" json:"landingUrl"`
	UserAgent      string     `gorm:"type:text" json:"userAgent"`
	SessionID      string     `gorm:"size:128" json:"sessionId"`
	VisitedAt      time.Time  `json:"visitedAt"`
}

type Order struct {
	ID                             uuid.UUID       `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	TenantID                       uuid.UUID       `gorm:"type:uuid;not null" json:"tenantId"`
	OrderNumber                    string          `gorm:"uniqueIndex;size:64;not null" json:"orderNumber"`
	IdempotencyKey                 string          `gorm:"size:128;not null" json:"idempotencyKey"`
	CustomerName                   string          `gorm:"size:255;not null" json:"customerName"`
	CustomerPhone                  string          `gorm:"size:64;not null" json:"customerPhone"`
	CustomerEmail                  string          `gorm:"size:255" json:"customerEmail"`
	CustomerUserID                 *uuid.UUID      `gorm:"type:uuid" json:"customerUserId,omitempty"`
	ShippingAddress                string          `gorm:"type:text;not null" json:"shippingAddress"`
	PaymentMethod                  string          `gorm:"size:32;not null;default:COD" json:"paymentMethod"`
	Status                         string          `gorm:"size:32;not null;default:ORDER_PLACED" json:"status"`
	ReferredByCode                 string          `gorm:"size:64" json:"referredByCode"`
	DirectDistributorID            *uuid.UUID      `gorm:"type:uuid" json:"directDistributorId,omitempty"`
	CommissionPlanID               *uuid.UUID      `gorm:"type:uuid" json:"commissionPlanId,omitempty"`
	PlatformProfitSharePctSnapshot decimal.Decimal `gorm:"type:numeric(5,2);not null" json:"platformProfitSharePctSnapshot"`
	TotalMarketRevenue             decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"totalMarketRevenue"`
	DeliveryCharge                 decimal.Decimal `gorm:"type:numeric(14,2);not null;default:0.00" json:"deliveryCharge"`
	TotalUnitCost                  decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"totalUnitCost"`
	TotalDistributorCommissions    decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"totalDistributorCommissions"`
	RetainedUnallocatedAmount      decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"retainedUnallocatedAmount"`
	BrandGrossProfit               decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"brandGrossProfit"`
	SuperAdminShare                decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"superAdminShare"`
	BrandNetProfit                 decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"brandNetProfit"`
	PlacedAt                       time.Time       `json:"placedAt"`
	ClearedAt                      *time.Time      `json:"clearedAt,omitempty"`
	VoidedAt                       *time.Time      `json:"voidedAt,omitempty"`
	CreatedAt                      time.Time       `json:"createdAt"`
	UpdatedAt                      time.Time       `json:"updatedAt"`
	Items                          []OrderItem     `gorm:"foreignKey:OrderID" json:"items,omitempty"`
}

type OrderItem struct {
	ID                 uuid.UUID       `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	OrderID            uuid.UUID       `gorm:"type:uuid;not null" json:"orderId"`
	ProductID          *uuid.UUID      `gorm:"type:uuid" json:"productId,omitempty"`
	SKU                string          `gorm:"size:128;not null" json:"sku"`
	ProductName        string          `gorm:"size:255;not null" json:"productName"`
	Quantity           int             `gorm:"not null" json:"quantity"`
	UnitCostPrice      decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"unitCostPrice"`
	UnitWholesalePrice decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"unitWholesalePrice"`
	UnitMarketPrice    decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"unitMarketPrice"`
	UnitRetailPrice    decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"unitRetailPrice"`
	LineMarketRevenue  decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"lineMarketRevenue"`
	LineUnitCost       decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"lineUnitCost"`
}

type LedgerEntry struct {
	ID              uuid.UUID       `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	TenantID        uuid.UUID       `gorm:"type:uuid;not null" json:"tenantId"`
	OrderID         *uuid.UUID      `gorm:"type:uuid" json:"orderId,omitempty"`
	PayoutID        *uuid.UUID      `gorm:"type:uuid" json:"payoutId,omitempty"`
	BeneficiaryType string          `gorm:"size:32;not null" json:"beneficiaryType"`
	DistributorID   *uuid.UUID      `gorm:"type:uuid" json:"distributorId,omitempty"`
	Layer           int             `gorm:"not null;default:0" json:"layer"`
	EntryType       string          `gorm:"size:32;not null" json:"entryType"`
	Amount          decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"amount"`
	Status          string          `gorm:"size:32;not null;default:PENDING" json:"status"`
	Description     string          `gorm:"type:text" json:"description"`
	CreatedAt       time.Time       `json:"createdAt"`
	UpdatedAt       time.Time       `json:"updatedAt"`
}

type PayoutRequest struct {
	ID                uuid.UUID       `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	TenantID          uuid.UUID       `gorm:"type:uuid;not null" json:"tenantId"`
	DistributorID     uuid.UUID       `gorm:"type:uuid;not null" json:"distributorId"`
	Amount            decimal.Decimal `gorm:"type:numeric(14,2);not null" json:"amount"`
	Status            string          `gorm:"size:32;not null;default:REQUESTED" json:"status"`
	BankName          string          `gorm:"size:128" json:"bankName"`
	BankAccountNumber string          `gorm:"size:64" json:"bankAccountNumber"`
	BankAccountHolder string          `gorm:"size:128" json:"bankAccountHolder"`
	BankReference     string          `gorm:"size:128" json:"bankReference"`
	Notes             string          `gorm:"type:text" json:"notes"`
	RequestedAt       time.Time       `json:"requestedAt"`
	ProcessedAt       *time.Time      `json:"processedAt,omitempty"`
	ProcessedByUserID *uuid.UUID      `gorm:"type:uuid" json:"processedByUserId,omitempty"`
}

type AuditLog struct {
	ID          uuid.UUID  `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	TenantID    *uuid.UUID `gorm:"type:uuid" json:"tenantId,omitempty"`
	ActorUserID *uuid.UUID `gorm:"type:uuid" json:"actorUserId,omitempty"`
	ActorRole   string     `gorm:"size:32" json:"actorRole"`
	Action      string     `gorm:"size:128;not null" json:"action"`
	EntityType  string     `gorm:"size:64" json:"entityType"`
	EntityID    string     `gorm:"size:128" json:"entityId"`
	Details     string     `gorm:"type:jsonb;default:'{}'" json:"details"`
	CreatedAt   time.Time  `json:"createdAt"`
}

type WebhookDelivery struct {
	ID        uuid.UUID `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	TenantID  uuid.UUID `gorm:"type:uuid;not null" json:"tenantId"`
	EventType string    `gorm:"size:64;not null" json:"eventType"`
	Payload   string    `gorm:"type:jsonb;default:'{}'" json:"payload"`
	Status    string    `gorm:"size:32;not null;default:PENDING" json:"status"`
	Attempts  int       `gorm:"not null;default:0" json:"attempts"`
	LastError string    `gorm:"type:text" json:"lastError"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

package service

import (
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/kiyona/ref-api/internal/domain"
	"github.com/shopspring/decimal"
	"gorm.io/gorm"
)

type WalletSummary struct {
	PendingCommissions decimal.Decimal `json:"pendingCommissions"`
	ClearedTotal       decimal.Decimal `json:"clearedTotal"`
	PaidOutTotal       decimal.Decimal `json:"paidOutTotal"`
	PendingPayouts     decimal.Decimal `json:"pendingPayouts"`
	AvailableBalance   decimal.Decimal `json:"availableBalance"`
	DirectL1Total      decimal.Decimal `json:"directL1Total"`
	TeamOverrideTotal  decimal.Decimal `json:"teamOverrideTotal"`
}

func GetDistributorWallet(db *gorm.DB, distributorID uuid.UUID) (WalletSummary, error) {
	var summary WalletSummary

	type row struct {
		Pending    decimal.Decimal
		Cleared    decimal.Decimal
		DirectL1   decimal.Decimal
		OverrideL2 decimal.Decimal
	}
	var r row
	err := db.Raw(`
		SELECT
			COALESCE(SUM(CASE WHEN status = 'PENDING' AND entry_type = 'COMMISSION_CREDIT' THEN amount ELSE 0 END), 0) AS pending,
			COALESCE(SUM(CASE WHEN status = 'CLEARED' AND entry_type IN ('COMMISSION_CREDIT', 'CLAWBACK_DEBIT') THEN amount ELSE 0 END), 0) AS cleared,
			COALESCE(SUM(CASE WHEN status != 'VOIDED' AND entry_type = 'COMMISSION_CREDIT' AND layer = 1 THEN amount ELSE 0 END), 0) AS direct_l1,
			COALESCE(SUM(CASE WHEN status != 'VOIDED' AND entry_type = 'COMMISSION_CREDIT' AND layer >= 2 THEN amount ELSE 0 END), 0) AS override_l2
		FROM ledger_entries
		WHERE distributor_id = ?
	`, distributorID).Scan(&r).Error
	if err != nil {
		return summary, err
	}

	var payoutTotals struct {
		Paid      decimal.Decimal
		Requested decimal.Decimal
	}
	err = db.Raw(`
		SELECT
			COALESCE(SUM(CASE WHEN status = 'PAID' THEN amount ELSE 0 END), 0) AS paid,
			COALESCE(SUM(CASE WHEN status IN ('REQUESTED', 'APPROVED') THEN amount ELSE 0 END), 0) AS requested
		FROM payout_requests
		WHERE distributor_id = ?
	`, distributorID).Scan(&payoutTotals).Error
	if err != nil {
		return summary, err
	}

	avail := r.Cleared.Sub(payoutTotals.Paid).Sub(payoutTotals.Requested)
	if avail.IsNegative() {
		avail = decimal.Zero
	}

	return WalletSummary{
		PendingCommissions: r.Pending.Round(2),
		ClearedTotal:       r.Cleared.Round(2),
		PaidOutTotal:       payoutTotals.Paid.Round(2),
		PendingPayouts:     payoutTotals.Requested.Round(2),
		AvailableBalance:   avail.Round(2),
		DirectL1Total:      r.DirectL1.Round(2),
		TeamOverrideTotal:  r.OverrideL2.Round(2),
	}, nil
}

func RequestPayout(db *gorm.DB, dist domain.Distributor, amount decimal.Decimal, bankName, bankAccount, bankHolder string) (*domain.PayoutRequest, error) {
	if !amount.IsPositive() {
		return nil, errors.New("payout amount must be positive")
	}

	var req domain.PayoutRequest
	err := db.Transaction(func(tx *gorm.DB) error {
		wallet, err := GetDistributorWallet(tx, dist.ID)
		if err != nil {
			return err
		}
		if amount.GreaterThan(wallet.AvailableBalance) {
			return fmt.Errorf("requested amount %s exceeds available balance %s", amount.StringFixed(2), wallet.AvailableBalance.StringFixed(2))
		}

		if bankName == "" {
			bankName = dist.BankName
		}
		if bankAccount == "" {
			bankAccount = dist.BankAccountNumber
		}
		if bankHolder == "" {
			bankHolder = dist.BankAccountHolder
		}

		req = domain.PayoutRequest{
			ID:                uuid.New(),
			TenantID:          dist.TenantID,
			DistributorID:     dist.ID,
			Amount:            amount.Round(2),
			Status:            "REQUESTED",
			BankName:          bankName,
			BankAccountNumber: bankAccount,
			BankAccountHolder: bankHolder,
			RequestedAt:       time.Now(),
		}
		return tx.Create(&req).Error
	})
	if err != nil {
		return nil, err
	}
	return &req, nil
}

func ProcessPayout(db *gorm.DB, tenantID, payoutID, actorUserID uuid.UUID, status, bankRef, notes string) (*domain.PayoutRequest, error) {
	var updated domain.PayoutRequest
	err := db.Transaction(func(tx *gorm.DB) error {
		var req domain.PayoutRequest
		if err := tx.Where("id = ? AND tenant_id = ?", payoutID, tenantID).First(&req).Error; err != nil {
			return err
		}
		now := time.Now()
		req.Status = status
		req.BankReference = bankRef
		req.Notes = notes
		req.ProcessedAt = &now
		req.ProcessedByUserID = &actorUserID

		if err := tx.Save(&req).Error; err != nil {
			return err
		}

		if status == "PAID" {
			pID := req.ID
			dID := req.DistributorID
			debit := domain.LedgerEntry{
				ID:              uuid.New(),
				TenantID:        tenantID,
				PayoutID:        &pID,
				BeneficiaryType: domain.BeneficiaryDistributor,
				DistributorID:   &dID,
				Layer:           0,
				EntryType:       domain.LedgerTypePayoutDebit,
				Amount:          req.Amount.Neg(),
				Status:          domain.LedgerStatusCleared,
				Description:     fmt.Sprintf("Payout paid (Ref: %s)", bankRef),
			}
			if err := tx.Create(&debit).Error; err != nil {
				return err
			}
		}

		updated = req
		return nil
	})
	if err != nil {
		return nil, err
	}
	return &updated, nil
}


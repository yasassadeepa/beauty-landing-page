-- 010_remove_unreferred_legacy_accounts.sql
-- Remove legacy accounts that were created without referral attribution, while preserving
-- the primary root distributor thinkbigpositive@gmail.com and any distributor record that
-- already has financial/network history.

-- Customer accounts created without referral attribution can be safely removed so the
-- same email can register again through a distributor link. Existing orders keep their
-- customer_email snapshot; orders.customer_user_id is ON DELETE SET NULL.
DELETE FROM users u
WHERE u.tenant_id = '11111111-1111-1111-1111-111111111111'
  AND u.role = 'CUSTOMER'
  AND LOWER(TRIM(u.email)) <> 'thinkbigpositive@gmail.com'
  AND COALESCE(NULLIF(TRIM(u.referred_by_code), ''), '') = ''
  AND u.direct_distributor_id IS NULL;

-- Remove un-referred distributor profiles only when they are isolated legacy rows.
-- Rows with downline, orders, ledger entries, payouts, or tracked visits are preserved
-- to avoid damaging genealogy or financial history.
WITH removed_distributors AS (
    DELETE FROM distributors d
    WHERE d.tenant_id = '11111111-1111-1111-1111-111111111111'
      AND LOWER(TRIM(d.email)) <> 'thinkbigpositive@gmail.com'
      AND COALESCE(NULLIF(TRIM(d.referred_by_code), ''), '') = ''
      AND d.parent_distributor_id IS NULL
      AND NOT EXISTS (
          SELECT 1 FROM distributors child
          WHERE child.parent_distributor_id = d.id
      )
      AND NOT EXISTS (
          SELECT 1 FROM orders o
          WHERE o.direct_distributor_id = d.id
      )
      AND NOT EXISTS (
          SELECT 1 FROM ledger_entries le
          WHERE le.distributor_id = d.id
      )
      AND NOT EXISTS (
          SELECT 1 FROM payout_requests pr
          WHERE pr.distributor_id = d.id
      )
      AND NOT EXISTS (
          SELECT 1 FROM referral_visits rv
          WHERE rv.distributor_id = d.id
      )
    RETURNING d.user_id
)
DELETE FROM users u
WHERE u.id IN (
    SELECT user_id FROM removed_distributors WHERE user_id IS NOT NULL
)
  AND NOT EXISTS (
      SELECT 1 FROM distributors d
      WHERE d.user_id = u.id
  );

-- 009_customer_referral_attribution.sql
-- Track customer account signups created through distributor referral links.

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS referred_by_code VARCHAR(64) NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS direct_distributor_id UUID REFERENCES distributors(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS referred_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_users_direct_distributor ON users(direct_distributor_id);
CREATE INDEX IF NOT EXISTS idx_users_referred_by_code ON users(referred_by_code);

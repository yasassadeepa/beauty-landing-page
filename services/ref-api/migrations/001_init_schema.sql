-- 001_init_schema.sql
-- Multi-Tenant Multi-Level Referral & Profit-Split Platform Schema (PostgreSQL 16+)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Tenants (Connected E-Commerce Sites / Brands)
CREATE TABLE IF NOT EXISTS tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    site_id VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(255) NOT NULL DEFAULT '',
    public_api_key VARCHAR(128) NOT NULL UNIQUE,
    secret_webhook_key VARCHAR(128) NOT NULL,
    webhook_url VARCHAR(512) NOT NULL DEFAULT '',
    platform_profit_share_pct NUMERIC(5,2) NOT NULL DEFAULT 10.00,
    delivery_charge NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Users (SUPER_ADMIN, SITE_OWNER, DISTRIBUTOR)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE SET NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_users_tenant_role ON users(tenant_id, role);

-- 3. Distributors (Per-tenant referral roster with upline genealogy pointer)
CREATE TABLE IF NOT EXISTS distributors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    distributor_code VARCHAR(64) NOT NULL,
    parent_distributor_id UUID REFERENCES distributors(id) ON DELETE SET NULL,
    referred_by_code VARCHAR(64) NOT NULL DEFAULT '',
    full_name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL DEFAULT '',
    nic VARCHAR(64) NOT NULL DEFAULT '',
    contact_number VARCHAR(64) NOT NULL DEFAULT '',
    email VARCHAR(255) NOT NULL DEFAULT '',
    kyc_status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    bank_name VARCHAR(128) NOT NULL DEFAULT '',
    bank_account_number VARCHAR(64) NOT NULL DEFAULT '',
    bank_account_holder VARCHAR(128) NOT NULL DEFAULT '',
    bank_branch VARCHAR(128) NOT NULL DEFAULT '',
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (tenant_id, distributor_code)
);
CREATE INDEX IF NOT EXISTS idx_distributors_tenant_parent ON distributors(tenant_id, parent_distributor_id);
CREATE INDEX IF NOT EXISTS idx_distributors_nic ON distributors(nic);
CREATE INDEX IF NOT EXISTS idx_distributors_user ON distributors(user_id);

-- 4. Products (SKU Pricing Structure)
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    sku VARCHAR(128) NOT NULL,
    name VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL DEFAULT '',
    category VARCHAR(128) NOT NULL DEFAULT '',
    volume VARCHAR(64) NOT NULL DEFAULT '',
    cost_price NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    wholesale_js_price NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    commissionable_market_price NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    storefront_retail_price NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    image_url TEXT NOT NULL DEFAULT '',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (tenant_id, sku)
);
CREATE INDEX IF NOT EXISTS idx_products_tenant_active ON products(tenant_id, is_active);

-- 5. Commission Plans (Configurable Multi-Level Plans per Tenant)
CREATE TABLE IF NOT EXISTS commission_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    version INT NOT NULL DEFAULT 1,
    calculation_base VARCHAR(32) NOT NULL DEFAULT 'MARKET_PRICE',
    missing_upline_rule VARCHAR(64) NOT NULL DEFAULT 'RETAINED_BY_BRAND_ADMIN',
    max_layers INT NOT NULL DEFAULT 6,
    layer_percentages JSONB NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_commission_plans_tenant_active ON commission_plans(tenant_id, is_active);

-- 6. Referral Visits
CREATE TABLE IF NOT EXISTS referral_visits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    distributor_id UUID REFERENCES distributors(id) ON DELETE SET NULL,
    referred_by_code VARCHAR(64) NOT NULL,
    landing_url TEXT NOT NULL DEFAULT '',
    user_agent TEXT NOT NULL DEFAULT '',
    session_id VARCHAR(128) NOT NULL DEFAULT '',
    visited_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_referral_visits_tenant_code ON referral_visits(tenant_id, referred_by_code, visited_at);

-- 7. Orders (COD & Online Lifecycle + Snapshotted Financial Waterfall)
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    order_number VARCHAR(64) NOT NULL UNIQUE,
    idempotency_key VARCHAR(128) NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(64) NOT NULL,
    customer_email VARCHAR(255) NOT NULL DEFAULT '',
    shipping_address TEXT NOT NULL,
    payment_method VARCHAR(32) NOT NULL DEFAULT 'COD',
    status VARCHAR(32) NOT NULL DEFAULT 'ORDER_PLACED',
    referred_by_code VARCHAR(64) NOT NULL DEFAULT '',
    direct_distributor_id UUID REFERENCES distributors(id) ON DELETE SET NULL,
    commission_plan_id UUID REFERENCES commission_plans(id) ON DELETE SET NULL,
    platform_profit_share_pct_snapshot NUMERIC(5,2) NOT NULL DEFAULT 10.00,
    total_market_revenue NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    delivery_charge NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    total_unit_cost NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    total_distributor_commissions NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    retained_unallocated_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    brand_gross_profit NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    super_admin_share NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    brand_net_profit NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    placed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    cleared_at TIMESTAMPTZ,
    voided_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (tenant_id, idempotency_key)
);
CREATE INDEX IF NOT EXISTS idx_orders_tenant_status ON orders(tenant_id, status, placed_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_direct_dist ON orders(direct_distributor_id);

-- 8. Order Items
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    sku VARCHAR(128) NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_cost_price NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    unit_wholesale_price NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    unit_market_price NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    unit_retail_price NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    line_market_revenue NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    line_unit_cost NUMERIC(14,2) NOT NULL DEFAULT 0.00
);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

-- 9. Payout Requests
CREATE TABLE IF NOT EXISTS payout_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    distributor_id UUID NOT NULL REFERENCES distributors(id) ON DELETE CASCADE,
    amount NUMERIC(14,2) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'REQUESTED',
    bank_name VARCHAR(128) NOT NULL DEFAULT '',
    bank_account_number VARCHAR(64) NOT NULL DEFAULT '',
    bank_account_holder VARCHAR(128) NOT NULL DEFAULT '',
    bank_reference VARCHAR(128) NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    processed_at TIMESTAMPTZ,
    processed_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_payout_requests_tenant_dist ON payout_requests(tenant_id, distributor_id, status);

-- 10. Immutable Double-Entry Ledger
CREATE TABLE IF NOT EXISTS ledger_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    payout_id UUID REFERENCES payout_requests(id) ON DELETE SET NULL,
    beneficiary_type VARCHAR(32) NOT NULL, -- DISTRIBUTOR, BRAND_ADMIN, SUPER_ADMIN
    distributor_id UUID REFERENCES distributors(id) ON DELETE SET NULL,
    layer INT NOT NULL DEFAULT 0, -- 1..6 for DISTRIBUTOR, 0 for BRAND_ADMIN/SUPER_ADMIN
    entry_type VARCHAR(32) NOT NULL, -- COMMISSION_CREDIT, BRAND_PROFIT_CREDIT, SUPER_ADMIN_SHARE_CREDIT, CLAWBACK_DEBIT, PAYOUT_DEBIT
    amount NUMERIC(14,2) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING', -- PENDING, CLEARED, VOIDED
    description TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ledger_tenant_beneficiary ON ledger_entries(tenant_id, beneficiary_type, status);
CREATE INDEX IF NOT EXISTS idx_ledger_distributor ON ledger_entries(distributor_id, status);
CREATE INDEX IF NOT EXISTS idx_ledger_order ON ledger_entries(order_id);

-- 11. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE SET NULL,
    actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    actor_role VARCHAR(32) NOT NULL DEFAULT '',
    action VARCHAR(128) NOT NULL,
    entity_type VARCHAR(64) NOT NULL DEFAULT '',
    entity_id VARCHAR(128) NOT NULL DEFAULT '',
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);

-- 12. Webhook Deliveries
CREATE TABLE IF NOT EXISTS webhook_deliveries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    event_type VARCHAR(64) NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    attempts INT NOT NULL DEFAULT 0,
    last_error TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_webhook_deliveries_tenant_status ON webhook_deliveries(tenant_id, status);


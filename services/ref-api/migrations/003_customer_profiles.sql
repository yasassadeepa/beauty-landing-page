-- 003_customer_profiles.sql
-- Add E-Commerce Customer Profile fields and link orders to customer accounts

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS phone VARCHAR(64) NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS address TEXT NOT NULL DEFAULT '';

ALTER TABLE orders
    ADD COLUMN IF NOT EXISTS customer_user_id UUID REFERENCES users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_orders_customer_user ON orders(customer_user_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(LOWER(customer_email));


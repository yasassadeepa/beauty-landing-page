-- 005_rebrand_aaryan_products.sql
-- Rebrand tenant to AARYAN Ayurveda and replace all old products with the 6 rebranded Aaryan Ayurveda SKUs

UPDATE tenants
SET name = 'Aaryan Ayurveda (JS Enterprises)'
WHERE site_id = 'kiyona';

-- Remove all old products for this tenant (order_items.product_id has ON DELETE SET NULL so past orders stay intact)
DELETE FROM products
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

-- Insert the 6 rebranded Aaryan Ayurveda products
INSERT INTO products (tenant_id, sku, name, full_name, category, volume, cost_price, wholesale_js_price, commissionable_market_price, storefront_retail_price, is_active)
VALUES
    ('11111111-1111-1111-1111-111111111111', 'aaryan-kunkumadhi-face-cream', 'Aaryan Kunkumadhi Face Cream', 'Aaryan Ayurveda Kunkumadhi Face Cream', 'Skincare', '30g', 845.00, 1225.25, 2450.50, 2450.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-hair-serum', 'Aaryan Hair Serum', 'Aaryan Ayurveda Hair Serum', 'Hair Care', '50ml', 910.00, 1319.50, 2639.00, 2650.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-foot-crack-cream', 'Aaryan Foot Crack Healing Cream', 'Aaryan Ayurveda Foot Crack Healing Cream', 'Foot Care', '30g', 450.00, 652.50, 1305.00, 1350.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-anti-acne-serum', 'Aaryan Anti-Acne Face Serum', 'Aaryan Ayurveda Anti-Acne Face Serum (Salicylic 2%)', 'Serums', '50ml', 760.00, 1102.00, 2204.00, 2200.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-head-massage-oil', 'Aaryan Head Massage Oil', 'Aaryan Ayurveda Head Massage Oil', 'Ayurvedic Wellness', '100ml', 520.00, 754.00, 1508.00, 1508.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-peenas-oil', 'Aaryan Peenas Oil', 'Aaryan Ayurveda Peenas Catarrh Relief Oil', 'Ayurvedic Wellness', '100ml', 480.00, 696.00, 1392.00, 1392.00, TRUE)
ON CONFLICT (tenant_id, sku) DO UPDATE SET
    name = EXCLUDED.name,
    full_name = EXCLUDED.full_name,
    category = EXCLUDED.category,
    volume = EXCLUDED.volume,
    cost_price = EXCLUDED.cost_price,
    wholesale_js_price = EXCLUDED.wholesale_js_price,
    commissionable_market_price = EXCLUDED.commissionable_market_price,
    storefront_retail_price = EXCLUDED.storefront_retail_price,
    is_active = TRUE;


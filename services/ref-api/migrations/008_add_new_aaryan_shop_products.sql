-- 008_add_new_aaryan_shop_products.sql
-- Add the 4 new Aaryan Ayurveda storefront products shown in the updated shop assets.

INSERT INTO products (
    tenant_id,
    sku,
    name,
    full_name,
    category,
    volume,
    cost_price,
    wholesale_js_price,
    commissionable_market_price,
    storefront_retail_price,
    is_active
)
VALUES
    ('11111111-1111-1111-1111-111111111111', 'aaryan-kumkumadhi-face-cream', 'Aaryan Kumkumadhi Face Cream', 'Aaryan Ayurveda Kumkumadhi Face Cream', 'Face Care', '30g', 845.00, 1225.25, 2450.50, 2450.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-vitamin-c-face-serum', 'Aaryan Vitamin C Face Serum', 'Aaryan Ayurveda Radiant Boost Vitamin C Face Serum', 'Serums', '50ml', 810.00, 1174.50, 2349.00, 2350.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-body-lotion', 'Aaryan Body Lotion', 'Aaryan Ayurveda Body Lotion', 'Body Care', '200ml', 980.00, 1421.00, 2842.00, 2850.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-herbal-soap', 'Aaryan Herbal Soap', 'Aaryan Ayurveda Purifying Herbal Soap', 'Body Care', '100g', 280.00, 406.00, 812.00, 850.00, TRUE)
ON CONFLICT (tenant_id, sku) DO UPDATE
SET
    name = EXCLUDED.name,
    full_name = EXCLUDED.full_name,
    category = EXCLUDED.category,
    volume = EXCLUDED.volume,
    cost_price = EXCLUDED.cost_price,
    wholesale_js_price = EXCLUDED.wholesale_js_price,
    commissionable_market_price = EXCLUDED.commissionable_market_price,
    storefront_retail_price = EXCLUDED.storefront_retail_price,
    is_active = EXCLUDED.is_active;

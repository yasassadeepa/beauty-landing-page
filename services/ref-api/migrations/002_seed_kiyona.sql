-- 002_seed_kiyona.sql
-- Seed Kiyona (Tenant #1), Default 6-Layer Commission Plan, and Product Catalog

INSERT INTO tenants (id, site_id, name, domain, public_api_key, secret_webhook_key, platform_profit_share_pct, status)
VALUES (
    '11111111-1111-1111-1111-111111111111',
    'kiyona',
    'Kiyona & Aarya Ayurveda (JS Enterprises)',
    'localhost:5173',
    'kiyona_pub_live_001',
    'kiyona_wh_sec_001',
    10.00,
    'ACTIVE'
)
ON CONFLICT (site_id) DO NOTHING;

INSERT INTO commission_plans (id, tenant_id, name, version, calculation_base, missing_upline_rule, max_layers, layer_percentages, is_active)
VALUES (
    '22222222-2222-2222-2222-222222222222',
    '11111111-1111-1111-1111-111111111111',
    'JS Enterprises 6-Layer Standard Plan',
    1,
    'MARKET_PRICE',
    'RETAINED_BY_BRAND_ADMIN',
    6,
    '[
      {"layer": 1, "pct": "33.00", "label": "Direct Seller (L1)"},
      {"layer": 2, "pct": "7.00", "label": "Introducer (L2)"},
      {"layer": 3, "pct": "4.00", "label": "Layer 3 Override"},
      {"layer": 4, "pct": "3.00", "label": "Layer 4 Override"},
      {"layer": 5, "pct": "1.50", "label": "Layer 5 Override"},
      {"layer": 6, "pct": "1.00", "label": "Layer 6 Override"}
    ]'::jsonb,
    TRUE
)
ON CONFLICT DO NOTHING;

-- Seed all 11 Kiyona storefront SKUs (exact IDs matching apps/kiyona/src/data/products.js) + 4 additional JS Enterprises SKUs (15 total)
-- Formula: wholesale_js_price = cost * 1.45, commissionable_market_price = wholesale_js_price * 2
INSERT INTO products (tenant_id, sku, name, full_name, category, volume, cost_price, wholesale_js_price, commissionable_market_price, storefront_retail_price, is_active)
VALUES
    ('11111111-1111-1111-1111-111111111111', 'aarya-joint-pain-oil', 'Aarya Joint Pain Oil', 'Aarya Sandhi Joint Pain Relief Oil', 'Ayurvedic Wellness', '100ml', 650.00, 942.50, 1885.00, 1885.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aarya-catarrh-oil', 'Aarya Catarrh Oil', 'Aarya Peenas Catarrh Relief Oil', 'Ayurvedic Wellness', '50ml', 480.00, 696.00, 1392.00, 1392.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aarya-headache-oil', 'Aarya Headache Oil', 'Aarya Headache & Cooling Massage Oil', 'Ayurvedic Wellness', '50ml', 520.00, 754.00, 1508.00, 1508.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'kiyoni-body-lotion', 'Kiyoni Body Lotion', 'Kiyoni Advanced Skin Lightening Body Lotion', 'Skincare', '200ml', 980.00, 1421.00, 2842.00, 2850.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'kiyoni-face-cream', 'Kiyoni Face Cream', 'Kiyoni Advanced Skin Lightening Face Cream', 'Skincare', '30g', 845.00, 1225.25, 2450.50, 2450.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'kiyoni-salicylic-serum', 'Kiyoni Salicylic Serum', 'Kiyoni Salicylic Acid Anti-Acne Serum', 'Serums', '30ml', 760.00, 1102.00, 2204.00, 2200.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'kiyoni-vitamin-c-serum', 'Kiyoni Vitamin C Serum', 'Kiyoni Pure Vitamin C Brightening Serum', 'Serums', '30ml', 810.00, 1174.50, 2349.00, 2350.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'kiyoni-anti-wrinkle-serum', 'Kiyoni Anti-Wrinkle Serum', 'Kiyoni Anti-Wrinkle & Firming Serum', 'Serums', '30ml', 890.00, 1290.50, 2581.00, 2580.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'kiyoni-herbal-soap', 'Herbal Soap', 'Kiyoni Ayurvedic Brightening Herbal Soap', 'Skincare', '100g', 280.00, 406.00, 812.00, 850.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-foot-cream', 'Aaryan Foot Cream', 'Aaryan Ayurvedic Foot Crack Repair Cream', 'Foot Care', '50g', 450.00, 652.50, 1305.00, 1350.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'kiyoni-perfume-30ml', 'Kiyoni Perfume 30ml', 'Kiyoni Signature Eau de Parfum 30ml', 'Fragrance', '30ml', 620.00, 899.00, 1798.00, 1800.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'kiyoni-perfume-50ml', 'Kiyoni Perfume 50ml', 'Kiyoni Signature Eau de Parfum 50ml', 'Fragrance', '50ml', 950.00, 1377.50, 2755.00, 2750.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'kiyoni-perfume-100ml', 'Kiyoni Perfume 100ml', 'Kiyoni Signature Eau de Parfum 100ml', 'Fragrance', '100ml', 1550.00, 2247.50, 4495.00, 4500.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'kiyoni-hair-serum', 'Kiyoni Hair Serum', 'Kiyoni Maha Kesha Wardhani Hair Serum', 'Hair Care', '50ml', 910.00, 1319.50, 2639.00, 2650.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'ilandaari-men-hair-serum', 'Ilandaari Men Hair Serum', 'Ilandaari Men Ayurvedic Hair Growth Serum', 'Hair Care', '50ml', 930.00, 1348.50, 2697.00, 2700.00, TRUE)
ON CONFLICT (tenant_id, sku) DO NOTHING;


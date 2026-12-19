A-- 007_nine_aaryan_png_products.sql
-- Replace tenant products with the exact 9 Aaryan Ayurveda products matching the transparent PNG catalog

DELETE FROM products
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

INSERT INTO products (tenant_id, sku, name, full_name, category, volume, cost_price, wholesale_js_price, commissionable_market_price, storefront_retail_price, is_active)
VALUES
    ('11111111-1111-1111-1111-111111111111', 'aaryan-anti-wrinkle-serum', 'Aaryan Anti-Wrinkle Face Serum', 'Aaryan Ayurveda Skin Renewing Anti-Wrinkle Face Serum', 'Serums', '50ml', 890.00, 1290.50, 2581.00, 2580.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-anti-acne-serum', 'Aaryan Anti-Acne Salicylic 2% Serum', 'Aaryan Ayurveda Acne Defense Anti-Acne Salicylic 2% Serum', 'Serums', '50ml', 760.00, 1102.00, 2204.00, 2200.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-hair-serum', 'Aaryan Hair Serum', 'Aaryan Ayurveda Hair Serum', 'Hair Care', '50ml', 910.00, 1319.50, 2639.00, 2650.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-foot-crack-cream', 'Aaryan Foot Crack Healing Cream', 'Aaryan Ayurveda Foot Crack Healing Cream', 'Foot Care', '30g', 450.00, 652.50, 1305.00, 1350.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-head-massage-oil', 'Aaryan Head Massage Oil', 'Aaryan Ayurveda Head Massage Oil', 'Ayurvedic Wellness', '100ml', 520.00, 754.00, 1508.00, 1508.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-pain-relief-oil', 'Aaryan Pain Relief Oil', 'Aaryan Ayurveda Pain Relief Oil', 'Ayurvedic Wellness', '100ml', 650.00, 942.50, 1885.00, 1885.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-peenas-oil', 'Aaryan Peenas Oil', 'Aaryan Ayurveda Peenas Oil', 'Ayurvedic Wellness', '100ml', 480.00, 696.00, 1392.00, 1392.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-elixir-perfume', 'Aaryan Élixir Eau de Parfum', 'Aaryan Ayurveda Élixir Eau de Parfum', 'Fragrance', '30ml', 620.00, 899.00, 1798.00, 1800.00, TRUE),
    ('11111111-1111-1111-1111-111111111111', 'aaryan-elixir-pour-homme', 'Aaryan Élixir Pour Homme', 'Aaryan Ayurveda Élixir Pour Homme Eau de Parfum', 'Fragrance', '30ml', 670.00, 971.50, 1943.00, 1950.00, TRUE);


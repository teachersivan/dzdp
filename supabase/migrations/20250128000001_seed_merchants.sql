-- Seed sample merchants

-- Helper function to get category id by name
-- Note: In a real migration we might not use DO blocks like this for simple inserts, but it helps here.
-- Instead, we'll use subqueries directly in the INSERT statement.

INSERT INTO merchants (name, category_id, address, phone, business_hours, avg_price, rating, review_count, description, images, is_active)
SELECT 
    '美味厨房',
    id,
    '幸福路88号',
    '010-12345678',
    '10:00 - 22:00',
    88.00,
    4.5,
    120,
    '提供正宗的本地美食，环境优雅，服务周到。',
    '["https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=cozy+restaurant+interior+with+warm+lighting+and+delicious+food+on+table&image_size=landscape_4_3", "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=chef+cooking+delicious+food+in+kitchen&image_size=landscape_4_3"]'::json,
    true
FROM categories WHERE name = '美食'
UNION ALL
SELECT 
    '时尚购物中心',
    id,
    '商业街1号',
    '010-87654321',
    '09:00 - 22:00',
    500.00,
    4.2,
    85,
    '汇集国际知名品牌，一站式购物体验。',
    '["https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=modern+shopping+mall+interior+with+luxury+brands+and+shoppers&image_size=landscape_4_3"]'::json,
    true
FROM categories WHERE name = '购物'
UNION ALL
SELECT 
    '欢乐影城',
    id,
    '文化广场3楼',
    '010-11223344',
    '10:00 - 24:00',
    60.00,
    4.8,
    200,
    'IMAX巨幕厅，震撼视听享受。',
    '["https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=movie+theater+entrance+with+neon+lights+and+popcorn&image_size=landscape_4_3"]'::json,
    true
FROM categories WHERE name = '娱乐'
UNION ALL
SELECT 
    '阳光家政',
    id,
    '生活小区5号楼',
    '010-55667788',
    '08:00 - 20:00',
    200.00,
    4.9,
    50,
    '专业保洁、月嫂、育儿嫂服务。',
    '["https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=professional+house+cleaning+service+team+in+uniform&image_size=landscape_4_3"]'::json,
    true
FROM categories WHERE name = '生活服务'
ON CONFLICT DO NOTHING;

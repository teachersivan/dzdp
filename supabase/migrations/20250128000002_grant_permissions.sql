-- Grant usage on schema public
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Grant permissions for users table
GRANT SELECT, INSERT, UPDATE ON users TO anon, authenticated;

-- Grant permissions for merchants table
GRANT SELECT ON merchants TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON merchants TO authenticated;

-- Grant permissions for categories table
GRANT SELECT ON categories TO anon, authenticated;

-- Grant permissions for reviews table
GRANT SELECT, INSERT ON reviews TO anon, authenticated;
GRANT UPDATE, DELETE ON reviews TO authenticated;

-- Grant permissions for favorites table
GRANT SELECT, INSERT, DELETE ON favorites TO anon, authenticated;

-- Grant permissions for review_likes table
GRANT SELECT, INSERT, DELETE ON review_likes TO anon, authenticated;

-- Ensure sequences are accessible if any (though usually handled by serial/identity)
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

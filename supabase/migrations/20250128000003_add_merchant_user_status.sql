-- Add user_id to merchants to link to the user who owns the merchant profile
ALTER TABLE merchants ADD COLUMN user_id UUID REFERENCES public.users(id);

-- Add status to merchants for the approval workflow
ALTER TABLE merchants ADD COLUMN status VARCHAR(20) DEFAULT 'pending';

-- Create index for performance
CREATE INDEX idx_merchants_user_id ON merchants(user_id);

-- Add comment
COMMENT ON COLUMN merchants.status IS 'pending, approved, rejected';

-- Grant permissions for the new columns (though mostly handled by table grants, explicit grants for columns aren't usually needed if table is granted, but let's be safe if RLS is involved later)
-- Granting ALL on the table again to ensure role has access to new columns
GRANT ALL PRIVILEGES ON merchants TO authenticated;
GRANT ALL PRIVILEGES ON merchants TO anon;

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
const supabaseServiceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase URL or Service Role Key');
} else {
  console.log('Supabase Config Loaded:', {
    url: supabaseUrl,
    keyLength: supabaseServiceKey.length
  });
}

// Use service role key for backend operations to bypass RLS when needed
// or to manage users securely.
export const supabase = createClient(supabaseUrl, supabaseServiceKey);

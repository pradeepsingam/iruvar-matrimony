import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

async function main() {
  const { error } = await supabase.rpc('exec_sql', { sql: `
    DROP POLICY IF EXISTS "Admins can view their own role" ON admin_users;
    CREATE POLICY "Admins can view their own role" ON admin_users FOR SELECT USING (auth.uid() = id);
  `})
  
  // Wait, Supabase doesn't have an `exec_sql` RPC by default.
  // We cannot execute raw SQL from JS client.
}

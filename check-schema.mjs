import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

async function main() {
  const { data: profiles } = await supabase.from('profiles').select('*').limit(1)
  console.log('profiles cols:', profiles ? Object.keys(profiles[0]) : [])
  
  const { data: priv } = await supabase.from('profile_private').select('*').limit(1)
  console.log('profile_private cols:', priv && priv.length > 0 ? Object.keys(priv[0]) : 'no data')
}
main()

import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

async function main() {
  const profileId = '22da9d50-5582-44d6-b648-01d4febfdc8d'
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', profileId).single()
  console.log('Profile owner:', profile.owner_user_id)
  
  if (profile.owner_user_id) {
    const { data: user, error } = await supabase.auth.admin.getUserById(profile.owner_user_id)
    console.log('Auth user email:', user?.user?.email)
    console.log('Auth user phone:', user?.user?.phone)
  }
}
main()

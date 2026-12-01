import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

async function main() {
  const email = 'ipradeep.here@gmail.com'
  console.log(`Looking up user by email: ${email}`)
  
  // Get user ID from auth.users (can't directly query auth.users from JS client easily, but admin API can)
  const { data: { users }, error: authError } = await supabase.auth.admin.listUsers()
  if (authError) {
    console.error('Auth Error:', authError)
    return
  }
  
  const user = users.find(u => u.email === email)
  if (!user) {
    console.log('User not found in auth.users')
    return
  }
  
  console.log(`Found user: ${user.id}`)
  
  const { data: upsertData, error: upsertError } = await supabase
    .from('admin_users')
    .upsert({ id: user.id, role: 'super_admin' })
    .select()
    
  if (upsertError) {
    console.error('Upsert Error:', upsertError)
  } else {
    console.log('Successfully set as super_admin:', upsertData)
  }
  
  // Let's also verify their profile just in case!
  const { data: profileUpdate, error: profileError } = await supabase
    .from('profiles')
    .update({ 
      verification_status: 'verified', 
      account_status: 'active',
      searchable: true,
      registration_status: 'completed'
    })
    .eq('owner_user_id', user.id)
    .select()
    
  if (profileError) {
    console.error('Profile Update Error:', profileError)
  } else {
    console.log('Profile verified:', profileUpdate)
  }
}

main()

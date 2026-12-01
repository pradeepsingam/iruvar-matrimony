import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

async function main() {
  const id = '22da9d50-5582-44d6-b648-01d4febfdc8d'
  console.log('Querying profile:', id)
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).single()
  console.log('Data:', data ? data.id : null)
  console.log('Error:', error)
}
main()

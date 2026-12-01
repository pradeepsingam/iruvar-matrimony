import { describe, it, expect, vi } from 'vitest'
import { loginAction } from '@/actions/auth'
import { createClient } from '@/lib/supabase/server'

describe('Authentication Actions', () => {
  it('rejects login with invalid email format', async () => {
    const formData = new FormData()
    formData.append('email', 'not-an-email')
    formData.append('password', 'password123')
    
    const res = await loginAction(formData)
    expect(res.error).toBeDefined()
    expect(res.error).toContain('Invalid form data')
  })

  it('accepts valid login data', async () => {
    const mockSupabase = await createClient()
    // Explicitly mock the implementation for this test
    vi.mocked(mockSupabase.auth.signInWithPassword).mockImplementation(async () => ({ data: {} as any, error: null }))
    
    const formData = new FormData()
    formData.append('email', 'test@iruvar.example')
    formData.append('password', 'ValidPass123!')
    
    const res = await loginAction(formData)
    expect(res.error).toBeUndefined()
  })
})

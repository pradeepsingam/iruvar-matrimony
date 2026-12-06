import { beforeEach, describe, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ signUp: vi.fn(), verifyOtp: vi.fn(), resend: vi.fn(), signOut: vi.fn(), from: vi.fn() }))
vi.mock('@/lib/supabase/server', () => ({ createClient: async () => ({ auth: mocks, from: mocks.from }) }))
vi.mock('@/lib/settings', () => ({ getSiteSettings: async () => ({ registrations_open: true }) }))
import { registerAction, resendOtpAction, verifyEmailOtpAction } from '@/actions/auth'
beforeEach(() => { vi.clearAllMocks(); mocks.signUp.mockResolvedValue({ data: { session: null }, error: null }); mocks.resend.mockResolvedValue({ error: null }) })
const form = (values: Record<string, string>) => { const f = new FormData(); Object.entries(values).forEach(([k,v]) => f.set(k,v)); return f }
describe('signup verification', () => {
  it('uses native signup with profile metadata, without an admin-generated link', async () => {
    expect(await registerAction(form({ email: 'new@example.com', password: 'ValidPass123!', gender: 'female', profile_created_for: 'Self' }))).toMatchObject({ success: true })
    expect(mocks.signUp).toHaveBeenCalledWith(expect.objectContaining({ options: { data: { gender: 'female', profile_created_for: 'Self' } } }))
  })
  it('rejects an auto-confirmed signup session', async () => {
    mocks.signUp.mockResolvedValue({ data: { session: { access_token: 'test' } }, error: null })
    expect((await registerAction(form({ email: 'new@example.com', password: 'ValidPass123!' }))).error).toContain('confirmation is not enabled')
    expect(mocks.signOut).toHaveBeenCalledWith({ scope: 'local' })
  })
  it('resends only signup codes with native server rate limits', async () => {
    expect(await resendOtpAction('new@example.com')).toEqual({ success: true })
    expect(mocks.resend).toHaveBeenCalledWith({ type: 'signup', email: 'new@example.com' })
  })
  it('rejects nonnumeric codes before verification', async () => {
    expect((await verifyEmailOtpAction(form({ email: 'new@example.com', otp: 'abcdef' }))).error).toBeDefined()
    expect(mocks.verifyOtp).not.toHaveBeenCalled()
  })
  it('never falls back to a magic link after a bad signup code', async () => {
    mocks.verifyOtp.mockResolvedValue({ data: {}, error: { message: 'Code expired' } })
    expect(await verifyEmailOtpAction(form({ email: 'new@example.com', otp: '123456' }))).toEqual({ error: 'Code expired' })
    expect(mocks.verifyOtp).toHaveBeenCalledExactlyOnceWith({ email: 'new@example.com', token: '123456', type: 'signup' })
    expect(mocks.from).not.toHaveBeenCalled()
  })
})

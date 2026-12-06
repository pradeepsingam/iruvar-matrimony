import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { sendEmail } from '@/lib/email'
const mocks = vi.hoisted(() => ({ insert: vi.fn() }))
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient: () => ({ from: () => ({ insert: mocks.insert }) }) }))
const message = { to: 'member@example.com', subject: 'Verified', html: '<p>Verified</p>', text: 'Verified', type: 'account_verified', idempotencyKey: 'iruvar/job-1' }
beforeEach(() => {
  vi.stubEnv('RESEND_API_KEY', 'test-key'); vi.stubEnv('EMAIL_FROM', 'Iruvar <noreply@iruvar.lk>')
  vi.stubEnv('EMAIL_REPLY_TO', 'support@iruvar.lk'); vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co')
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-secret'); mocks.insert.mockResolvedValue({ error: null })
})
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks() })
describe('email delivery', () => {
  it('sends with a stable idempotency key and support reply address', async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: 'mail-1' }) }); vi.stubGlobal('fetch', fetch)
    expect(await sendEmail(message)).toEqual({ success: true, id: 'mail-1' })
    const options = fetch.mock.calls[0][1]
    expect(options.headers['Idempotency-Key']).toBe('iruvar/job-1')
    expect(JSON.parse(options.body)).toMatchObject({ from: 'Iruvar <noreply@iruvar.lk>', reply_to: 'support@iruvar.lk', to: ['member@example.com'] })
  })
  it('does not retry a delivered message when logging fails', async () => {
    mocks.insert.mockRejectedValue(new Error('database unavailable')); vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: 'mail-2' }) }))
    expect(await sendEmail(message)).toEqual({ success: true, id: 'mail-2' })
  })
  it('does not expose provider response contents', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 429, json: async () => ({ message: 'private content' }) }))
    expect((await sendEmail(message)).error).toBe('Email provider rejected the request (429)')
  })
})

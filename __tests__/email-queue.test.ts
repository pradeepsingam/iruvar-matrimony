import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
const m = vi.hoisted(() => ({ claim: vi.fn(), user: vi.fn(), send: vi.fn(), writes: [] as any[], preferences: {} as any, jobs: [] as any[] }))
vi.mock('@/lib/email', () => ({ sendEmail: m.send }))
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient: () => ({
  rpc: m.claim,
  auth: { admin: { getUserById: m.user } },
  from: (table: string) => {
    const response = () => table === 'profiles' ? { data: [{ id: 'profile', account_status: 'active', verification_status: 'verified', searchable: true }], error: null } : table === 'member_notification_preferences' ? { data: m.preferences, error: null } : { error: null }
    const chain: any = { select: () => chain, eq: () => chain, maybeSingle: async () => response(), update: (value: any) => { m.writes.push(value); return chain }, then: (resolve: any) => Promise.resolve(response()).then(resolve) }
    return chain
  }
}) }))
import { processEmailQueue, isEligibleMatch } from '@/lib/email-queue'
import { toMatchCandidate } from '@/lib/matching'
beforeEach(() => {
  vi.clearAllMocks(); m.writes.length = 0; m.preferences = {}
  m.jobs = [{ id: 'job-1', event_type: 'interest_received', recipient_user_id: 'member', payload: {}, attempts: 1 }]
  m.claim.mockImplementation(async () => ({ data: m.jobs, error: null }))
  m.user.mockResolvedValue({ data: { user: { email: 'verified@example.com', email_confirmed_at: '2026-12-01' } }, error: null })
  m.send.mockResolvedValue({ success: true, id: 'mail-1' })
  vi.stubEnv('RESEND_API_KEY', 'test'); vi.stubEnv('EMAIL_FROM', 'noreply@iruvar.lk')
})
afterEach(() => vi.unstubAllEnvs())
describe('notification queue', () => {
  it('sends only to the verified auth email with a stable retry identity', async () => {
    expect(await processEmailQueue()).toMatchObject({ sent: 1 })
    expect(m.send).toHaveBeenCalledWith(expect.objectContaining({ to: 'verified@example.com', idempotencyKey: 'iruvar/job-1' }))
    expect(m.writes.at(-1)).toMatchObject({ status: 'sent', resend_message_id: 'mail-1' })
  })
  it('skips unverified users', async () => {
    m.user.mockResolvedValue({ data: { user: { email: 'unverified@example.com' } }, error: null })
    expect(await processEmailQueue()).toMatchObject({ skipped: 1 }); expect(m.send).not.toHaveBeenCalled()
  })
  it('honors member interest opt-outs', async () => {
    m.preferences = { interest_emails: false }
    expect(await processEmailQueue()).toMatchObject({ skipped: 1 }); expect(m.send).not.toHaveBeenCalled()
  })
  it('retries a transient failure and stops after six attempts', async () => {
    m.send.mockResolvedValue({ error: 'Unavailable' })
    expect(await processEmailQueue()).toMatchObject({ failed: 1 })
    expect(m.writes.at(-1)).toMatchObject({ status: 'pending' })
    m.jobs[0].attempts = 6
    await processEmailQueue(); expect(m.writes.at(-1)).toMatchObject({ status: 'failed' })
  })
  it('keeps verification receipts enabled when optional emails are disabled', async () => {
    m.preferences = { interest_emails: false, match_emails: false }; m.jobs[0].event_type = 'account_verified'
    expect(await processEmailQueue()).toMatchObject({ sent: 1 })
  })
  it('does not treat missing partner preferences as a match', () => {
    const candidate = toMatchCandidate({ id: 'profile', current_country: 'Sri Lanka' })
    expect(isEligibleMatch(null, candidate)).toBe(false)
    expect(isEligibleMatch({ countries: ['Sri Lanka'] }, candidate)).toBe(true)
    expect(isEligibleMatch({ countries: ['Canada'] }, candidate)).toBe(false)
  })
})

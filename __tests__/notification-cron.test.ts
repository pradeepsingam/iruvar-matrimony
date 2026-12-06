// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
const process = vi.hoisted(() => vi.fn())
vi.mock('@/lib/email-queue', () => ({ processEmailQueue: process }))
import { POST } from '@/app/api/cron/notifications/route'
afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks() })
describe('notification endpoint', () => {
  it('rejects missing and incorrect credentials without processing mail', async () => {
    vi.stubEnv('CRON_SECRET', 'test-secret')
    for (const token of ['', 'Bearer wrong', 'Bearer ééééééééééééééééééé']) {
      expect((await POST(new Request('https://iruvar.lk/api/cron/notifications', { method: 'POST', headers: { authorization: token } }))).status).toBe(401)
    }
    expect(process).not.toHaveBeenCalled()
  })
  it('processes a bounded batch for the scheduler', async () => {
    vi.stubEnv('CRON_SECRET', 'test-secret'); process.mockResolvedValue({ sent: 2 })
    const res = await POST(new Request('https://iruvar.lk/api/cron/notifications', { method: 'POST', headers: { authorization: 'Bearer test-secret' } }))
    expect(res.status).toBe(200); expect(await res.json()).toEqual({ sent: 2 })
    expect(res.headers.get('cache-control')).toBe('no-store')
  })
})

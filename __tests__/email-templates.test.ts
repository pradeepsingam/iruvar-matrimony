import { describe, it, expect } from 'vitest'
import { otpEmailHtml, profileApprovedEmailHtml, newRegistrationEmailHtml, escapeHtml } from '@/lib/email-templates'

describe('email templates', () => {
  it('keeps the OTP email content', () => {
    const html = otpEmailHtml('123456')
    expect(html).toContain('Verify Your Email Address')
    expect(html).toMatch(/class="otp-code"[^>]*>123456<\/p>/)
    expect(html).toContain('expire in 15 minutes')
  })

  it('builds the approval email with profile ID and dashboard link', () => {
    const html = profileApprovedEmailHtml({ firstName: 'Meera', publicId: 'TB000008' })
    expect(html).toContain('Your Profile Has Been Approved')
    expect(html).toContain('Dear Meera,')
    expect(html).toContain('TB000008')
    expect(html).toMatch(/href="https?:\/\/[^"]+\/member\/dashboard"/)
  })

  it('builds the support notice with registration details', () => {
    const html = newRegistrationEmailHtml({ email: 'new@example.com', profileCreatedFor: 'Son', gender: null, registeredAt: new Date('2026-10-16T08:00:00Z') })
    expect(html).toContain('New Member Registration')
    expect(html).toContain('new@example.com')
    expect(html).toContain('Son')
    expect(html).toContain('Not given')
  })

  it('escapes user-provided values', () => {
    expect(escapeHtml('<b>"x"</b>')).toBe('&lt;b&gt;&quot;x&quot;&lt;/b&gt;')
    expect(profileApprovedEmailHtml({ firstName: '<script>', publicId: 'TB1' })).not.toContain('<script>')
  })
})

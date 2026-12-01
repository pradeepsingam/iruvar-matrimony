import { describe, it, expect } from 'vitest'
import { changePasswordSchema, setNewPasswordSchema } from '@/schemas/auth'

const first = (r: { success: boolean; error?: { issues: { message: string }[] } }) => r.error?.issues[0]?.message

describe('changePasswordSchema', () => {
  const ok = { current_password: 'oldpass123', new_password: 'newpass456', confirm_password: 'newpass456' }

  it('accepts a valid change', () => {
    expect(changePasswordSchema.safeParse(ok).success).toBe(true)
  })
  it('requires 8+ characters', () => {
    expect(first(changePasswordSchema.safeParse({ ...ok, new_password: 'short', confirm_password: 'short' }))).toMatch(/at least 8/)
  })
  it('requires the confirmation to match', () => {
    expect(first(changePasswordSchema.safeParse({ ...ok, confirm_password: 'different1' }))).toBe('Passwords do not match')
  })
  it('rejects reusing the current password', () => {
    expect(first(changePasswordSchema.safeParse({ current_password: 'samepass1', new_password: 'samepass1', confirm_password: 'samepass1' }))).toMatch(/different/)
  })
})

describe('setNewPasswordSchema', () => {
  it('requires matching passwords', () => {
    expect(setNewPasswordSchema.safeParse({ password: 'newpass456', confirm_password: 'newpass456' }).success).toBe(true)
    expect(setNewPasswordSchema.safeParse({ password: 'newpass456', confirm_password: 'nope12345' }).success).toBe(false)
  })
})

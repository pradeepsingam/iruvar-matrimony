import { describe, it, expect } from 'vitest'
import { getMemberProfile } from '@/lib/member-auth'

describe('Member Authorization', () => {
  it('validates member authentication using global mocks', async () => {
    // Tests that the getMemberProfile gracefully handles the mocked auth structure
    const result = await getMemberProfile()
    
    expect(result.user).toBeDefined()
    expect(result.user.id).toBe('test-user-123') // From setup.ts
    
    expect(result.profile).toBeDefined()
    expect(result.profile.id).toBe('mock-id') // From setup.ts
  })
})

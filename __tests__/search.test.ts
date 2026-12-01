import { describe, it, expect } from 'vitest'
import { ilikeAny } from '@/lib/search'

describe('ilikeAny', () => {
  it('builds an or-filter across columns', () => {
    expect(ilikeAny(['a', 'b'], 'TB0001')).toBe('a.ilike.%TB0001%,b.ilike.%TB0001%')
  })
  it('strips characters that break PostgREST filters', () => {
    expect(ilikeAny(['a'], 'Smith, (John)')).toBe('a.ilike.%Smith John%')
  })
  it('returns null for an empty search', () => {
    expect(ilikeAny(['a'], ' ,() ')).toBeNull()
  })
})

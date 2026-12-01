import { describe, it, expect, vi, beforeEach } from 'vitest'
import { hardDeleteProfile, softDeleteProfile } from '@/actions/admin/members'

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

vi.mock('@/lib/storage', () => ({
  deleteFromR2: vi.fn().mockResolvedValue(true),
  getSignedDownloadUrl: vi.fn(),
  getSignedUploadUrl: vi.fn(),
}))

vi.mock('@/lib/featured-profiles', () => ({
  setProfileHomepageStatus: vi.fn().mockResolvedValue(true),
  getFeaturedProfileIds: vi.fn().mockResolvedValue([]),
}))

const mockRequireAdmin = vi.fn()
vi.mock('@/lib/permissions', async () => {
  const { roleHasPermission } = await import('@/lib/roles')
  return {
    requireAdmin: () => mockRequireAdmin(),
    requirePermission: async (permission: Parameters<typeof roleHasPermission>[1]) => {
      const auth = await mockRequireAdmin()
      return auth && roleHasPermission(auth.role, permission) ? auth : null
    },
  }
})

const mockDeleteUser = vi.fn().mockResolvedValue({ data: {}, error: null })
const mockFrom = vi.fn()

vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: () => ({
    auth: {
      admin: {
        deleteUser: mockDeleteUser,
      },
    },
    from: mockFrom,
  }),
}))

describe('Admin Delete Profile Operations', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('rejects unauthorized users from performing hard delete', async () => {
    mockRequireAdmin.mockResolvedValueOnce(null)
    const result = await hardDeleteProfile('profile-123')
    expect(result).toEqual({ error: 'Unauthorized' })
  })

  it('rejects unauthorized users from performing soft delete', async () => {
    mockRequireAdmin.mockResolvedValueOnce(null)
    const result = await softDeleteProfile('profile-123', 'Testing')
    expect(result).toEqual({ error: 'Unauthorized' })
  })

  it('only lets super admins hard delete', async () => {
    mockRequireAdmin.mockResolvedValueOnce({ user: { id: 'admin-1' }, role: 'admin' })
    expect(await hardDeleteProfile('profile-123')).toEqual({ error: 'Unauthorized' })
    expect(mockFrom).not.toHaveBeenCalled()
  })

  it('blocks staff from soft deleting', async () => {
    mockRequireAdmin.mockResolvedValueOnce({ user: { id: 'staff-1' }, role: 'staff' })
    expect(await softDeleteProfile('profile-123', 'Testing')).toEqual({ error: 'Unauthorized' })
    expect(mockFrom).not.toHaveBeenCalled()
  })

  it('performs complete hard delete of profile, files, and auth user', async () => {
    mockRequireAdmin.mockResolvedValueOnce({
      user: { id: 'admin-1' },
      role: 'super_admin',
    })

    mockFrom.mockImplementation((table: string) => {
      if (table === 'profiles') {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: {
                  id: 'profile-123',
                  public_id: 'TB0001',
                  owner_user_id: 'auth-user-999',
                },
                error: null,
              }),
            }),
          }),
          delete: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({ error: null }),
          }),
        }
      }
      if (table === 'profile_photos') {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({
              data: [{ object_key: 'photos/p1.jpg' }],
              error: null,
            }),
          }),
        }
      }
      if (table === 'profile_horoscope') {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              maybeSingle: vi.fn().mockResolvedValue({
                data: { horoscope_object_key: 'docs/h1.pdf' },
                error: null,
              }),
            }),
          }),
        }
      }
      if (table === 'audit_logs') {
        return {
          insert: vi.fn().mockResolvedValue({ error: null }),
        }
      }
      return {
        select: vi.fn().mockReturnThis(),
        insert: vi.fn().mockResolvedValue({ error: null }),
        delete: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
      }
    })

    const result = await hardDeleteProfile('profile-123', 'Testing purge')
    expect(result).toEqual({ success: true })
    expect(mockDeleteUser).toHaveBeenCalledWith('auth-user-999')
  })

  it('performs soft delete by updating account_status to deleted', async () => {
    mockRequireAdmin.mockResolvedValueOnce({
      user: { id: 'admin-1' },
      role: 'admin',
    })

    const mockUpdate = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ error: null }),
    })
    const mockInsert = vi.fn().mockResolvedValue({ error: null })

    mockFrom.mockImplementation((table: string) => {
      if (table === 'profiles') {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: { account_status: 'active', searchable: true },
                error: null,
              }),
            }),
          }),
          update: mockUpdate,
        }
      }
      return {
        insert: mockInsert,
      }
    })

    const result = await softDeleteProfile('profile-123', 'Violation')
    expect(result).toEqual({ success: true })
    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        account_status: 'deleted',
        searchable: false,
      })
    )
  })
})

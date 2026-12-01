import { describe, it, expect } from 'vitest'
import { assignableRoles, canAccessRoute, roleHasPermission } from '@/lib/roles'

describe('admin role permissions', () => {
  it('gives staff day-to-day access only', () => {
    expect(roleHasPermission('staff', 'members.verify')).toBe(true)
    expect(roleHasPermission('staff', 'members.create')).toBe(true)
    expect(roleHasPermission('staff', 'members.delete')).toBe(false)
    expect(roleHasPermission('staff', 'admin_users.manage')).toBe(false)
  })

  it('lets admins manage staff but not hard delete or change settings', () => {
    expect(roleHasPermission('admin', 'admin_users.manage')).toBe(true)
    expect(roleHasPermission('admin', 'members.hard_delete')).toBe(false)
    expect(roleHasPermission('admin', 'settings.manage')).toBe(false)
    expect(assignableRoles('admin')).toEqual(['staff'])
  })

  it('gives super admins everything', () => {
    expect(roleHasPermission('super_admin', 'members.hard_delete')).toBe(true)
    expect(assignableRoles('super_admin')).toEqual(['staff', 'admin', 'super_admin'])
  })

  it('never grants members anything', () => {
    expect(roleHasPermission('member', 'members.view')).toBe(false)
    expect(assignableRoles('member')).toEqual([])
  })

  it('maps admin routes to permissions', () => {
    expect(canAccessRoute('staff', '/admin/members')).toBe(true)
    expect(canAccessRoute('staff', '/admin/members/new')).toBe(true)
    expect(canAccessRoute('staff', '/admin/created')).toBe(true)
    expect(canAccessRoute('staff', '/admin/suspended')).toBe(false)
    expect(canAccessRoute('staff', '/admin/users')).toBe(false)
    expect(canAccessRoute('admin', '/admin/form-options/religions')).toBe(true)
    expect(canAccessRoute('admin', '/admin/settings')).toBe(false)
  })
})

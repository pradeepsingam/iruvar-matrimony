// Role → permission matrix. Pure (no server imports) so client components can use it.

export type AdminRole = 'member' | 'staff' | 'admin' | 'super_admin'

export type Permission =
  | 'members.view'
  | 'members.verify'
  | 'members.edit'
  | 'members.create'
  | 'members.suspend'
  | 'members.delete'
  | 'members.hard_delete'
  | 'interests.manage'
  | 'matches.manage'
  | 'content.manage'
  | 'enquiries.view'
  | 'reports.view'
  | 'email.manage'
  | 'form_options.manage'
  | 'audit.view'
  | 'admin_users.manage'
  | 'settings.manage'

const STAFF: Permission[] = [
  'members.view',
  'members.verify',
  'members.edit',
  'members.create',
  'interests.manage',
  'matches.manage',
  'content.manage',
  'enquiries.view',
]

const ADMIN: Permission[] = [
  ...STAFF,
  'members.suspend',
  'members.delete',
  'reports.view',
  'email.manage',
  'form_options.manage',
  'audit.view',
  'admin_users.manage',
]

const SUPER_ADMIN: Permission[] = [...ADMIN, 'members.hard_delete', 'settings.manage']

export const ROLE_PERMISSIONS: Record<AdminRole, ReadonlySet<Permission>> = {
  member: new Set(),
  staff: new Set(STAFF),
  admin: new Set(ADMIN),
  super_admin: new Set(SUPER_ADMIN),
}

export const ROLE_LABELS: Record<Exclude<AdminRole, 'member'>, string> = {
  staff: 'Staff',
  admin: 'Admin',
  super_admin: 'Super Admin',
}

export function roleHasPermission(role: AdminRole, permission: Permission) {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false
}

/** Roles the actor may create, assign or remove. Admins manage staff; super admins manage everyone. */
export function assignableRoles(actor: AdminRole): Exclude<AdminRole, 'member'>[] {
  if (actor === 'super_admin') return ['staff', 'admin', 'super_admin']
  if (actor === 'admin') return ['staff']
  return []
}

/** Sidebar/page path → permission needed to open it. Paths not listed only need any admin role. */
export const ROUTE_PERMISSIONS: Record<string, Permission> = {
  '/admin/members/new': 'members.create',
  '/admin/created': 'members.create',
  '/admin/suspended': 'members.suspend',
  '/admin/email': 'email.manage',
  '/admin/reports': 'reports.view',
  '/admin/form-options': 'form_options.manage',
  '/admin/users': 'admin_users.manage',
  '/admin/audit': 'audit.view',
  '/admin/settings': 'settings.manage',
}

export function canAccessRoute(role: AdminRole, href: string) {
  const match = Object.keys(ROUTE_PERMISSIONS)
    .filter((p) => href === p || href.startsWith(p + '/'))
    .sort((a, b) => b.length - a.length)[0]
  return match ? roleHasPermission(role, ROUTE_PERMISSIONS[match]) : true
}

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import {
  type AdminRole,
  type Permission,
  roleHasPermission,
} from "@/lib/roles"

export type { AdminRole, Permission } from "@/lib/roles"
export { roleHasPermission, ROLE_PERMISSIONS, ROLE_LABELS, assignableRoles } from "@/lib/roles"

export async function getAdminRole(userId: string): Promise<AdminRole | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.from('admin_users').select('role').eq('id', userId).single()
  if (error || !data) return null
  return data.role as AdminRole
}

export async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const role = await getAdminRole(user.id)
  if (!role || role === 'member') {
    return null
  }
  return { user, role }
}

/**
 * Like requireAdmin, but also requires the role to grant `permission`.
 * Returns null when the user is not an admin or lacks the permission.
 */
export async function requirePermission(permission: Permission) {
  const auth = await requireAdmin()
  if (!auth || !roleHasPermission(auth.role, permission)) return null
  return auth
}

export function hasPermission(currentRole: AdminRole, requiredRole: AdminRole) {
  const hierarchy: Record<AdminRole, number> = {
    'member': 0,
    'staff': 1,
    'admin': 2,
    'super_admin': 3
  }

  return hierarchy[currentRole] >= hierarchy[requiredRole]
}

/** For admin pages: sends users without `permission` back to the dashboard. */
export async function requirePagePermission(permission: Permission) {
  const auth = await requirePermission(permission)
  if (!auth) redirect("/admin/dashboard")
  return auth
}

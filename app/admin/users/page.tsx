import { redirect } from "next/navigation"
import { requirePermission } from "@/lib/permissions"
import { listAdminUsersAction } from "@/actions/admin/users"
import { AdminUsersManager } from "@/components/admin/admin-users-manager"
import { assignableRoles } from "@/lib/roles"

export default async function AdminUsersPage() {
  const auth = await requirePermission("admin_users.manage")
  if (!auth) redirect("/admin/dashboard")

  const { data: users, error } = await listAdminUsersAction()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">Admin Users</h1>
        <p className="text-sm text-[var(--color-muted-text)] mt-1">
          Create staff and admin accounts and control what each person can do in the admin panel.
        </p>
      </div>

      {error ? (
        <p className="text-sm text-red-600">Could not load admin users: {error}</p>
      ) : (
        <AdminUsersManager
          users={users}
          currentUserId={auth.user.id}
          assignable={assignableRoles(auth.role)}
        />
      )}
    </div>
  )
}

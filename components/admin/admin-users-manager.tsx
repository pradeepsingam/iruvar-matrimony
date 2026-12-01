"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Plus, ShieldCheck, Trash2, X, Check, Minus } from "lucide-react"
import {
  createAdminUserAction,
  updateAdminRoleAction,
  removeAdminUserAction,
  type AdminUserRow,
} from "@/actions/admin/users"
import { ROLE_LABELS, ROLE_PERMISSIONS, type AdminRole, type Permission } from "@/lib/roles"

type StaffRole = Exclude<AdminRole, "member">

const ROLE_BADGE: Record<StaffRole, string> = {
  staff: "bg-blue-50 text-blue-700 border-blue-200",
  admin: "bg-amber-50 text-amber-700 border-amber-200",
  super_admin: "bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-[var(--color-primary)]/30",
}

const PERMISSION_ROWS: { label: string; permission: Permission }[] = [
  { label: "View & edit member profiles", permission: "members.edit" },
  { label: "Approve / reject verification", permission: "members.verify" },
  { label: "Interests & match suggestions", permission: "matches.manage" },
  { label: "Success stories & website content", permission: "content.manage" },
  { label: "Contact enquiries", permission: "enquiries.view" },
  { label: "Create member profiles", permission: "members.create" },
  { label: "Suspend & soft-delete members", permission: "members.suspend" },
  { label: "Reports & email notifications", permission: "reports.view" },
  { label: "Form options", permission: "form_options.manage" },
  { label: "Audit logs", permission: "audit.view" },
  { label: "Manage admin users", permission: "admin_users.manage" },
  { label: "Permanently delete members", permission: "members.hard_delete" },
  { label: "System settings", permission: "settings.manage" },
]

interface Props {
  users: AdminUserRow[]
  currentUserId: string
  assignable: StaffRole[]
}

export function AdminUsersManager({ users, currentUserId, assignable }: Props) {
  const router = useRouter()
  const [showCreate, setShowCreate] = useState(false)
  const [confirmRemove, setConfirmRemove] = useState<AdminUserRow | null>(null)
  const [rowError, setRowError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const changeRole = (user: AdminUserRow, role: StaffRole) => {
    setRowError(null)
    startTransition(async () => {
      const res = await updateAdminRoleAction(user.id, role)
      if (res.error) setRowError(res.error)
      else router.refresh()
    })
  }

  const remove = (user: AdminUserRow) => {
    setRowError(null)
    startTransition(async () => {
      const res = await removeAdminUserAction(user.id)
      setConfirmRemove(null)
      if (res.error) setRowError(res.error)
      else router.refresh()
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button className="gap-2" onClick={() => setShowCreate(true)}>
          <Plus className="w-4 h-4" /> Add Admin User
        </Button>
      </div>

      {rowError && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-4 py-2">{rowError}</p>
      )}

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[var(--color-background)] border-b border-[var(--color-border)] text-[var(--color-muted-text)] uppercase text-xs font-semibold">
            <tr>
              <th className="px-6 py-3">Name</th>
              <th className="px-6 py-3">Email</th>
              <th className="px-6 py-3">Role</th>
              <th className="px-6 py-3">Last sign-in</th>
              <th className="px-6 py-3">Added</th>
              <th className="px-6 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {users.map((user) => {
              const isSelf = user.id === currentUserId
              const canManage = !isSelf && assignable.includes(user.role)
              return (
                <tr key={user.id} className="hover:bg-[var(--color-background)]/50">
                  <td className="px-6 py-4 font-medium text-[var(--color-primary-text)]">
                    {user.full_name || "—"}
                    {isSelf && <span className="ml-2 text-xs text-[var(--color-muted-text)]">(you)</span>}
                  </td>
                  <td className="px-6 py-4 text-[var(--color-muted-text)]">{user.email || "—"}</td>
                  <td className="px-6 py-4">
                    {canManage ? (
                      <Select
                        aria-label={`Role for ${user.email}`}
                        className="h-8 w-36 text-xs"
                        value={user.role}
                        disabled={pending}
                        onChange={(e) => changeRole(user, e.target.value as StaffRole)}
                      >
                        {assignable.map((r) => (
                          <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                        ))}
                      </Select>
                    ) : (
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full border ${ROLE_BADGE[user.role]}`}>
                        <ShieldCheck className="w-3 h-3" /> {ROLE_LABELS[user.role]}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-[var(--color-muted-text)]">
                    {user.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleDateString() : "Never"}
                  </td>
                  <td className="px-6 py-4 text-[var(--color-muted-text)]">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {canManage && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={pending}
                        onClick={() => setConfirmRemove(user)}
                        className="h-8 px-2.5 text-xs gap-1 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </Button>
                    )}
                  </td>
                </tr>
              )
            })}
            {users.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-[var(--color-muted-text)]">No admin users yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <PermissionMatrix />

      {showCreate && (
        <CreateAdminDialog
          assignable={assignable}
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false)
            router.refresh()
          }}
        />
      )}

      {confirmRemove && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 space-y-4">
            <h3 className="font-bold text-gray-900">Remove admin access?</h3>
            <p className="text-sm text-gray-500">
              <strong>{confirmRemove.full_name || confirmRemove.email}</strong> will lose access to the admin panel
              immediately. Their login account is kept, so access can be restored later.
            </p>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setConfirmRemove(null)}>Cancel</Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700 text-white border-red-600"
                disabled={pending}
                onClick={() => remove(confirmRemove)}
              >
                {pending ? "Removing..." : "Remove Access"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function CreateAdminDialog({
  assignable,
  onClose,
  onCreated,
}: {
  assignable: StaffRole[]
  onClose: () => void
  onCreated: () => void
}) {
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setError(null)
    startTransition(async () => {
      const res = await createAdminUserAction({
        full_name: String(form.get("full_name") || ""),
        email: String(form.get("email") || ""),
        role: String(form.get("role")) as StaffRole,
        password: String(form.get("password") || ""),
      })
      if (res.error) setError(res.error)
      else onCreated()
    })
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <form onSubmit={submit} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-bold text-gray-900">Add Admin User</h3>
            <p className="text-sm text-gray-500 mt-1">
              If the email already has an account, it is given admin access and keeps its existing password.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="full_name">Full name</Label>
          <Input id="full_name" name="full_name" required minLength={2} autoComplete="off" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required autoComplete="off" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="role">Role</Label>
          <Select id="role" name="role" defaultValue={assignable[0]}>
            {assignable.map((r) => (
              <option key={r} value={r}>{ROLE_LABELS[r]}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Temporary password</Label>
          <Input id="password" name="password" type="password" minLength={8} autoComplete="new-password" />
          <p className="text-xs text-gray-500">
            Needed for new accounts (min 8 characters). Share it privately; they can change it via Forgot Password.
          </p>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button type="submit" className="flex-1" disabled={pending}>
            {pending ? "Creating..." : "Create"}
          </Button>
        </div>
      </form>
    </div>
  )
}

function PermissionMatrix() {
  const roles: StaffRole[] = ["staff", "admin", "super_admin"]
  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md overflow-x-auto">
      <div className="px-6 py-4 border-b border-[var(--color-border)]">
        <h2 className="font-semibold text-[var(--color-primary-text)]">Role permissions</h2>
        <p className="text-xs text-[var(--color-muted-text)] mt-0.5">
          Admins can add and manage Staff. Only Super Admins can manage Admins and other Super Admins.
        </p>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-[var(--color-background)] text-[var(--color-muted-text)] uppercase text-xs font-semibold">
          <tr>
            <th className="px-6 py-3 text-left">Permission</th>
            {roles.map((r) => (
              <th key={r} className="px-6 py-3 text-center">{ROLE_LABELS[r]}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)]">
          {PERMISSION_ROWS.map((row) => (
            <tr key={row.permission}>
              <td className="px-6 py-2.5 text-[var(--color-primary-text)]">{row.label}</td>
              {roles.map((r) => (
                <td key={r} className="px-6 py-2.5 text-center">
                  {ROLE_PERMISSIONS[r].has(row.permission) ? (
                    <Check className="w-4 h-4 text-green-600 inline" aria-label="Allowed" />
                  ) : (
                    <Minus className="w-4 h-4 text-gray-300 inline" aria-label="Not allowed" />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

"use server"

import { createAdminClient } from "@/lib/supabase/admin"
import { requirePermission } from "@/lib/permissions"
import { assignableRoles, type AdminRole } from "@/lib/roles"
import { revalidatePath } from "next/cache"
import { z } from "zod"

type StaffRole = Exclude<AdminRole, "member">

export interface AdminUserRow {
  id: string
  email: string | null
  full_name: string | null
  role: StaffRole
  created_at: string
  last_sign_in_at: string | null
}

const createSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  full_name: z.string().trim().min(2, "Enter the person's name").max(100),
  role: z.enum(["staff", "admin", "super_admin"]),
  // Only used when the email doesn't belong to an existing account
  password: z.string().min(8, "Temporary password must be at least 8 characters").max(72).optional().or(z.literal("")),
})

async function audit(
  actor: { user: { id: string }; role: AdminRole },
  action: string,
  entityId: string,
  oldValues: Record<string, unknown> | null,
  newValues: Record<string, unknown> | null
) {
  await createAdminClient().from("audit_logs").insert({
    actor_user_id: actor.user.id,
    actor_role: actor.role,
    action,
    entity_type: "admin_user",
    entity_id: entityId,
    old_values: oldValues,
    new_values: newValues,
  })
}

async function findAuthUserByEmail(email: string) {
  const supabase = createAdminClient()
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 })
    if (error) throw error
    const match = data.users.find((u) => u.email?.toLowerCase() === email)
    if (match) return match
    if (data.users.length < 200) return null
  }
  return null
}

async function countSuperAdmins() {
  const { count } = await createAdminClient()
    .from("admin_users")
    .select("id", { count: "exact", head: true })
    .eq("role", "super_admin")
  return count ?? 0
}

export async function listAdminUsersAction(): Promise<{ data: AdminUserRow[]; error?: string }> {
  const auth = await requirePermission("admin_users.manage")
  if (!auth) return { data: [], error: "Unauthorized" }

  const supabase = createAdminClient()
  const { data: rows, error } = await supabase
    .from("admin_users")
    .select("id, role, created_at")
    .neq("role", "member")
    .order("created_at", { ascending: true })
  if (error) return { data: [], error: error.message }

  const users = await Promise.all(
    (rows ?? []).map(async (r) => {
      const { data } = await supabase.auth.admin.getUserById(r.id)
      return {
        id: r.id,
        role: r.role as StaffRole,
        created_at: r.created_at,
        email: data.user?.email ?? null,
        full_name: (data.user?.user_metadata?.full_name as string | undefined) ?? null,
        last_sign_in_at: data.user?.last_sign_in_at ?? null,
      }
    })
  )
  return { data: users }
}

export async function createAdminUserAction(input: z.input<typeof createSchema>) {
  const auth = await requirePermission("admin_users.manage")
  if (!auth) return { error: "Unauthorized" }

  const parsed = createSchema.safeParse(input)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" }
  const { email, full_name, role, password } = parsed.data

  if (!assignableRoles(auth.role).includes(role)) {
    return { error: `You can't create ${role.replace("_", " ")} accounts` }
  }

  const supabase = createAdminClient()
  let userId: string
  let promotedExisting = false

  const existing = await findAuthUserByEmail(email)
  if (existing) {
    const { data: current } = await supabase.from("admin_users").select("role").eq("id", existing.id).maybeSingle()
    if (current && current.role !== "member") {
      return { error: "This person already has admin access" }
    }
    userId = existing.id
    promotedExisting = true
    if (!existing.user_metadata?.full_name) {
      await supabase.auth.admin.updateUserById(userId, { user_metadata: { ...existing.user_metadata, full_name } })
    }
  } else {
    if (!password) return { error: "Set a temporary password for the new account" }
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name },
    })
    if (error || !data.user) return { error: error?.message ?? "Could not create the account" }
    userId = data.user.id
  }

  const { error: roleError } = await supabase.from("admin_users").upsert({ id: userId, role }, { onConflict: "id" })
  if (roleError) return { error: roleError.message }

  await audit(auth, "create_admin_user", userId, null, { email, full_name, role, promoted_existing: promotedExisting })
  revalidatePath("/admin/users")
  return { success: true, promotedExisting }
}

export async function updateAdminRoleAction(userId: string, role: StaffRole) {
  const auth = await requirePermission("admin_users.manage")
  if (!auth) return { error: "Unauthorized" }
  if (userId === auth.user.id) return { error: "You can't change your own role" }

  const supabase = createAdminClient()
  const { data: target } = await supabase.from("admin_users").select("role").eq("id", userId).maybeSingle()
  if (!target || target.role === "member") return { error: "Admin user not found" }

  const allowed = assignableRoles(auth.role)
  if (!allowed.includes(target.role as StaffRole) || !allowed.includes(role)) {
    return { error: "You don't have permission to make this change" }
  }
  if (target.role === role) return { success: true }
  if (target.role === "super_admin" && (await countSuperAdmins()) <= 1) {
    return { error: "There must be at least one super admin" }
  }

  const { error } = await supabase.from("admin_users").update({ role }).eq("id", userId)
  if (error) return { error: error.message }

  await audit(auth, "update_admin_role", userId, { role: target.role }, { role })
  revalidatePath("/admin/users")
  return { success: true }
}

/** Removes admin access only; the login account itself is kept. */
export async function removeAdminUserAction(userId: string) {
  const auth = await requirePermission("admin_users.manage")
  if (!auth) return { error: "Unauthorized" }
  if (userId === auth.user.id) return { error: "You can't remove your own access" }

  const supabase = createAdminClient()
  const { data: target } = await supabase.from("admin_users").select("role").eq("id", userId).maybeSingle()
  if (!target || target.role === "member") return { error: "Admin user not found" }

  if (!assignableRoles(auth.role).includes(target.role as StaffRole)) {
    return { error: "You don't have permission to remove this user" }
  }
  if (target.role === "super_admin" && (await countSuperAdmins()) <= 1) {
    return { error: "There must be at least one super admin" }
  }

  const { error } = await supabase.from("admin_users").delete().eq("id", userId)
  if (error) return { error: error.message }

  await audit(auth, "remove_admin_user", userId, { role: target.role }, null)
  revalidatePath("/admin/users")
  return { success: true }
}

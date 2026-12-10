import { createAdminClient } from "@/lib/supabase/admin"

export function billingMode() {
  const mode = process.env.STRIPE_BILLING_MODE
  return mode === "test" || mode === "live" ? mode : null
}

export async function getMembership(userId: string) {
  const mode = billingMode()
  if (!mode) return null
  const { data, error } = await createAdminClient().from("stripe_memberships")
    .select("customer_id, status, subscription_id, paid_through")
    .eq("user_id", userId).eq("livemode", mode === "live").maybeSingle()
  if (error) throw new Error("Could not check billing status")
  return data
}

export function hasPaidAccess(membership: Awaited<ReturnType<typeof getMembership>>) {
  return Boolean(membership?.paid_through &&
    ["active", "past_due"].includes(membership.status) &&
    Date.parse(membership.paid_through) > Date.now())
}

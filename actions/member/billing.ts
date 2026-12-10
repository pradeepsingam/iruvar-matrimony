"use server"

import { redirect } from "next/navigation"
import { getMemberProfile, requireVerifiedMember } from "@/lib/member-auth"
import { createAdminClient } from "@/lib/supabase/admin"
import { getMembership } from "@/lib/billing/membership"
import { billingReturnUrl, premiumPlans, stripeConfiguration } from "@/lib/billing/stripe"

export async function startPremiumCheckout(formData: FormData) {
  const { user } = await requireVerifiedMember()
  await checkout(user, formData, "/member/billing")
}

export async function startReviewCheckout(formData: FormData) {
  const { user, profile } = await getMemberProfile()
  if (profile.verification_status === "verified" && profile.account_status === "active") {
    redirect("/member/billing")
  }
  if (!user.email_confirmed_at || profile.account_status !== "active" ||
      profile.verification_status !== "admin_pending") redirect("/member/pending")
  await checkout(user, formData, "/member/pending")
}

async function checkout(
  user: { id: string; email?: string },
  formData: FormData,
  returnPath: "/member/billing" | "/member/pending",
) {
  const unavailable = returnPath + "?result=unavailable"
  const config = stripeConfiguration()
  if (!config) redirect(unavailable)
  const interval = formData.get("interval")
  if (interval !== "month" && interval !== "year") redirect(unavailable)
  const { stripe, prices, mode } = config
  const price = prices[interval]
  let destination: string | null = null
  try {
    const premiumPrice = await stripe.prices.retrieve(price)
    if (!premiumPrice.active || premiumPrice.currency !== "usd" ||
        premiumPrice.unit_amount !== premiumPlans[interval].amount ||
        premiumPrice.recurring?.interval !== interval ||
        premiumPrice.recurring.interval_count !== 1 || premiumPrice.livemode !== (mode === "live")) {
      throw new Error("Invalid Premium price")
    }
    let customer = (await getMembership(user.id))?.customer_id
    if (!customer) {
      const created = await stripe.customers.create({ email: user.email }, {
        idempotencyKey: `iruvar-customer-${mode}-${user.id}`,
      })
      const { error } = await createAdminClient().from("stripe_memberships").upsert({
        user_id: user.id, livemode: mode === "live", customer_id: created.id,
      }, { onConflict: "user_id,livemode", ignoreDuplicates: true })
      if (error) throw error
      customer = (await getMembership(user.id))?.customer_id
      if (!customer) throw new Error("Missing customer mapping")
    }

    const [subscriptions, sessions] = await Promise.all([
      stripe.subscriptions.list({ customer, status: "all", limit: 100 }),
      stripe.checkout.sessions.list({ customer, limit: 1 }),
    ])
    const existingSubscription = subscriptions.data.some(subscription =>
      !["canceled", "incomplete_expired"].includes(subscription.status))
    const recent = sessions.data[0]
    if (existingSubscription || subscriptions.has_more) {
      destination = (await stripe.billingPortal.sessions.create({
        customer, return_url: billingReturnUrl(returnPath),
      })).url
    } else if (recent?.status === "open" && recent.url &&
        recent.metadata?.iruvar_price_id === price && recent.metadata?.iruvar_return_path === returnPath) {
      destination = recent.url
    } else {
      if (recent?.status === "open") await stripe.checkout.sessions.expire(recent.id)
      const returns = billingReturnUrl(returnPath)
      const session = await stripe.checkout.sessions.create({
        mode: "subscription", customer,
        managed_payments: { enabled: false },
        line_items: [{ price, quantity: 1 }],
        metadata: { iruvar_price_id: price, iruvar_return_path: returnPath },
        integration_identifier: "iruvar-premium-qjtmxpra",
        success_url: returns + "?result=processing",
        cancel_url: returns + "?result=canceled",
      }, { idempotencyKey: `iruvar-checkout-${customer}-${recent?.id || "first"}` })
      destination = session.url
    }
  } catch {
    console.error("Could not start Stripe Checkout")
  }
  redirect(destination ?? unavailable)
}

export async function openBillingPortal() {
  const { user } = await requireVerifiedMember()
  const config = stripeConfiguration()
  if (!config) redirect("/member/billing?result=unavailable")
  let destination: string | undefined
  try {
    const membership = await getMembership(user.id)
    if (membership) {
      const session = await config.stripe.billingPortal.sessions.create({
        customer: membership.customer_id, return_url: billingReturnUrl(),
      })
      destination = session.url
    }
  } catch {
    console.error("Could not open the Stripe billing portal")
  }
  redirect(destination ?? "/member/billing?result=unavailable")
}

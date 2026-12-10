import Stripe from "stripe"
import { stripeConfiguration } from "@/lib/billing/stripe"
import { createAdminClient } from "@/lib/supabase/admin"

const handledEvents = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "checkout.session.async_payment_failed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "customer.subscription.paused",
  "customer.subscription.resumed",
  "invoice.paid",
  "invoice.payment_failed",
])

async function paidThrough(stripe: Stripe, subscriptionId: string, prices: ReadonlySet<string>) {
  for await (const invoice of stripe.invoices.list({ subscription: subscriptionId, status: "paid", limit: 10 })) {
    let end = 0
    for await (const line of stripe.invoices.listLineItems(invoice.id, { limit: 100 })) {
      const price = line.pricing?.price_details?.price
      const priceId = typeof price === "string" ? price : price?.id
      if (priceId && prices.has(priceId) && line.parent?.subscription_item_details &&
          !line.parent.subscription_item_details.proration) {
        end = Math.max(end, line.period.end)
      }
    }
    if (end) return new Date(end * 1000).toISOString()
  }
  return null
}

export async function POST(request: Request) {
  const config = stripeConfiguration()
  if (!config) return new Response("Billing unavailable", { status: 503 })
  const signature = request.headers.get("stripe-signature")
  if (!signature) return new Response("Missing Stripe signature", { status: 400 })

  let event: Stripe.Event
  try {
    event = await config.stripe.webhooks.constructEventAsync(
      await request.text(), signature, config.webhook, undefined, Stripe.createSubtleCryptoProvider(),
    )
  } catch {
    return new Response("Invalid Stripe signature", { status: 400 })
  }
  if (event.livemode !== (config.mode === "live")) return new Response("Wrong Stripe mode", { status: 400 })
  if (!handledEvents.has(event.type)) return new Response(null, { status: 204 })

  const object = event.data.object as Stripe.Subscription | Stripe.Checkout.Session | Stripe.Invoice
  const customer = typeof object.customer === "string" ? object.customer : object.customer?.id
  if (!customer) return new Response(null, { status: 204 })

  try {
    const db = createAdminClient()
    const [{ data: membership, error: membershipError }, { data: processed, error: eventError }] = await Promise.all([
      db.from("stripe_memberships").select("user_id").eq("livemode", event.livemode)
        .eq("customer_id", customer).maybeSingle(),
      db.from("stripe_processed_events").select("event_id").eq("event_id", event.id).maybeSingle(),
    ])
    if (membershipError || eventError) throw new Error("Billing state lookup failed")
    if (!membership || processed) return new Response(null, { status: 204 })

    const observed = new Date().toISOString()
    const { stripe, entitlementPrices } = config
    let current: Stripe.Subscription | undefined
    let end: string | null = null
    for await (const sub of stripe.subscriptions.list({ customer, status: "all", limit: 25 })) {
      if (!sub.items.data.some(item => entitlementPrices.has(item.price.id))) continue
      current ??= sub
      if (!["active", "past_due"].includes(sub.status)) continue
      const paid = await paidThrough(stripe, sub.id, entitlementPrices)
      if (!end || (paid && paid > end)) {
        current = sub
        end = paid
      }
    }
    const { error } = await db.rpc("apply_stripe_membership_event", {
      p_event_id: event.id, p_livemode: event.livemode, p_customer_id: customer,
      p_subscription_id: current?.id ?? null, p_status: current?.status ?? null,
      p_paid_through: end, p_observed_at: observed,
    })
    if (error) throw new Error("Billing event could not be saved")
    return new Response(null, { status: 204 })
  } catch {
    console.error("Stripe webhook reconciliation failed", event.id, event.type)
    return new Response("Billing event could not be processed", { status: 500 })
  }
}

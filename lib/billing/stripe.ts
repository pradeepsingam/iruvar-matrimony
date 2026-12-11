import Stripe from "stripe"
import { billingMode } from "./membership"

export const premiumPlans = {
  month: { amount: 300, label: "$3 USD / month" },
  year: { amount: 2900, label: "$29 USD / year" },
} as const

export type PremiumInterval = keyof typeof premiumPlans

export function stripeConfiguration() {
  const mode = billingMode()
  const key = process.env.STRIPE_SECRET_KEY
  const month = process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID
  const year = process.env.STRIPE_PREMIUM_ANNUAL_PRICE_ID
  const legacyPrice = process.env.STRIPE_PREMIUM_PRICE_ID
  const webhook = process.env.STRIPE_WEBHOOK_SECRET
  if (!mode || !key || !new RegExp("^([rs]k)_" + mode + "_").test(key) ||
      !month?.startsWith("price_") || !year?.startsWith("price_") || month === year ||
      !webhook?.startsWith("whsec_")) return null
  const prices = { month, year }
  const entitlementPrices = new Set([month, year])
  if (legacyPrice?.startsWith("price_")) entitlementPrices.add(legacyPrice)
  return { mode, prices, entitlementPrices, webhook, stripe: new Stripe(key, {
    httpClient: Stripe.createFetchHttpClient(),
  }) }
}

export function billingReturnUrl(path: "/member/billing" | "/member/pending" = "/member/billing") {
  const url = new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")
  return new URL(path, url).href
}

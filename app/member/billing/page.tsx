import { openBillingPortal, startPremiumCheckout } from "@/actions/member/billing"
import { requireVerifiedMember } from "@/lib/member-auth"
import { getMembership, hasPaidAccess } from "@/lib/billing/membership"
import { premiumPlans, stripeConfiguration } from "@/lib/billing/stripe"
import { Button } from "@/components/ui/button"

export default async function BillingPage({ searchParams }: {
  searchParams: Promise<{ result?: string }>
}) {
  const { result } = await searchParams
  const config = stripeConfiguration()
  const member = config ? await requireVerifiedMember() : null
  const membership = member ? await getMembership(member.user.id).catch(() => null) : null
  const premium = hasPaidAccess(membership)
  const processing = result === "processing" && !premium

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="font-serif text-3xl font-bold text-primary">Iruvar Premium</h1>
      <p className="mt-3 text-muted-text">Send new interests with Iruvar Premium.</p>
      <section className="mt-6 space-y-4 rounded-xl border border-border bg-surface p-6">
        {config?.mode === "test" && <p className="text-sm text-muted-text">Sandbox billing</p>}
        <p className="font-semibold">{premium ? "Premium active" : "Free membership"}</p>
        {premium && membership?.paid_through && <p>
          Paid through {new Intl.DateTimeFormat("en-LK", {
            dateStyle: "long", timeZone: "Asia/Colombo",
          }).format(new Date(membership.paid_through))}
        </p>}
        {processing && <p role="status">Stripe is confirming your payment. Refresh this page to check your membership.</p>}
        {result === "canceled" && <p role="status">You left Checkout before finishing.</p>}
        {result === "unavailable" && <p role="status">Billing is temporarily unavailable. Please try again.</p>}
        {!config && <p>Online billing is currently unavailable.</p>}
        {config && <div className="flex flex-wrap gap-3">
          {!premium && !processing && <form action={startPremiumCheckout} className="flex flex-wrap gap-3">
            <Button name="interval" value="month">Monthly · {premiumPlans.month.label}</Button>
            <Button name="interval" value="year" variant="outline">Yearly · {premiumPlans.year.label}</Button>
          </form>}
          {membership && <form action={openBillingPortal}>
            <Button variant="outline">Manage billing</Button>
          </form>}
        </div>}
      </section>
    </div>
  )
}

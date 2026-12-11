
import { T } from "@/components/i18n/language-provider";
import { getMemberProfile } from "@/lib/member-auth"
import { redirect } from "next/navigation"
import { CreditCard, MessageCircle, UserCheck } from "lucide-react"
import { startReviewCheckout } from "@/actions/member/billing"
import { getMembership, hasPaidAccess } from "@/lib/billing/membership"
import { premiumPlans, stripeConfiguration } from "@/lib/billing/stripe"
import { Button } from "@/components/ui/button"

const whatsapp = "https://wa.me/94750888750"
const plans = [
  { interval: "month", name: "Monthly", featured: false },
  { interval: "year", name: "Annual", featured: true },
] as const

function paymentChat(plan: (typeof plans)[number]) {
  const message = `Hi Iruvar, I'd like to pay for the ${plan.name.toLowerCase()} Premium plan (${premiumPlans[plan.interval].label}). Please share the payment details.`
  return `${whatsapp}?text=${encodeURIComponent(message)}`
}

export default async function PendingVerificationPage({ searchParams }: {
  searchParams: Promise<{ result?: string }>
}) {
  const { result } = await searchParams
  const { isRestricted, profile, user } = await getMemberProfile()
  if (!isRestricted) redirect("/member/dashboard")
  const canPay = Boolean(user.email_confirmed_at) && profile.account_status === "active" &&
    profile.verification_status === "admin_pending"
  const config = canPay ? stripeConfiguration() : null
  const membership = config ? await getMembership(user.id).catch(() => undefined) : null
  const premium = membership ? hasPaidAccess(membership) : false
  const checkoutReady = Boolean(config) && membership !== undefined
  
  return (
    <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
      <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-6">
        <UserCheck className="w-8 h-8 text-[var(--color-primary)]" />
      </div>
      <h1 className="text-3xl font-serif font-extrabold text-[var(--color-primary)] tracking-tight"><T>{"Account Under Review"}</T></h1>
      <div className="max-w-md space-y-4 mt-6 text-[var(--color-primary-text)] leading-relaxed">
        {profile.account_status === 'suspended' ? (
          <p className="text-red-700 font-medium"><T>{"Your account has been suspended by an administrator."}</T></p>
        ) : (
          <>
            <p><T>{"Your profile is currently being reviewed by our team. We manually verify all members to ensure Iruvar remains a safe, authentic, and high-quality community."}</T></p>
            <p className="text-sm text-[var(--color-muted-text)]"><T>{"This usually takes 24-48 hours. We will send you an email once you're approved."}</T></p>
          </>
        )}
      </div>
      {canPay && (
        <section aria-labelledby="review-payment" className="mt-10 w-full max-w-xl rounded-xl border border-border bg-surface p-6 text-left shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <CreditCard aria-hidden="true" className="size-5 text-primary" />
            <h2 id="review-payment" className="text-xl font-semibold text-primary"><T>{"Iruvar Premium"}</T></h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-text"><T>{"Choose a plan while your profile is under review. Payment does not complete verification."}</T></p>
          {premium ? <p role="status" className="mt-5 font-semibold text-green-800"><T>{"Premium payment confirmed."}</T></p> : (
            <form action={checkoutReady ? startReviewCheckout : undefined} className="mt-5 grid gap-3 sm:grid-cols-2">
              {plans.map(plan => {
                const label = <>
                  <span><T>{plan.name}</T> · {premiumPlans[plan.interval].label}</span>
                  {plan.featured && <span className="text-xs text-[#ffdfb4]"><T>{"Save USD 7 per year"}</T></span>}
                </>
                const variant = plan.featured ? "default" : "outline"
                const className = "h-auto min-h-14 flex-col gap-1 rounded-lg px-3 py-3 font-semibold"
                return checkoutReady ? (
                  <Button key={plan.interval} type="submit" name="interval" value={plan.interval} variant={variant} className={className}>
                    {label}
                  </Button>
                ) : (
                  <Button key={plan.interval} asChild variant={variant} className={className}>
                    <a href={paymentChat(plan)} target="_blank" rel="noopener noreferrer">{label}</a>
                  </Button>
                )
              })}
            </form>
          )}
          {!premium && <p className="mt-3 text-sm text-muted-text">
            <T>{checkoutReady
              ? "Pay by card or with Apple Pay when available in Stripe Checkout."
              : "Select a plan to request its payment details on WhatsApp."}</T>
          </p>}
          {checkoutReady && result === "processing" && !premium && <p role="status" className="mt-3 text-sm"><T>{"Stripe is confirming your payment. Refresh this page to check the status."}</T></p>}
          {checkoutReady && result === "canceled" && <p role="status" className="mt-3 text-sm"><T>{"You left Checkout before finishing."}</T></p>}
          {checkoutReady && result === "unavailable" && <p role="status" className="mt-3 text-sm"><T>{"Checkout couldn’t open. Try again or contact us on WhatsApp."}</T></p>}
          <div className="mt-6 border-t border-border pt-5">
            <Button asChild variant="outline" className="gap-2">
              <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" className="size-4 text-green-700" /><T>{" WhatsApp for other payment methods"}</T></a>
            </Button>
          </div>
        </section>
      )}
    </div>
  )
}

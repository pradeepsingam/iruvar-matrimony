import { render, screen } from "@testing-library/react"
import { beforeEach, expect, it, vi } from "vitest"
import PendingVerificationPage from "@/app/member/pending/page"

const { getMemberProfile, stripeConfiguration } = vi.hoisted(() => ({
  getMemberProfile: vi.fn(),
  stripeConfiguration: vi.fn(),
}))

vi.mock("@/lib/member-auth", () => ({ getMemberProfile }))
vi.mock("@/actions/member/billing", () => ({ startReviewCheckout: vi.fn() }))
vi.mock("@/lib/billing/stripe", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/billing/stripe")>(),
  stripeConfiguration,
}))
vi.mock("@/lib/billing/membership", () => ({ getMembership: vi.fn(async () => null), hasPaidAccess: vi.fn() }))

async function renderReview(status = "active") {
  getMemberProfile.mockResolvedValue({
    isRestricted: true,
    profile: { verification_status: "admin_pending", account_status: status },
    user: { id: "member", email_confirmed_at: "2026-12-10T00:00:00Z" },
  })
  render(await PendingVerificationPage({ searchParams: Promise.resolve({}) }))
}

beforeEach(() => stripeConfiguration.mockReturnValue(null))

it("opens plan-specific WhatsApp messages and highlights annual savings when Stripe is disabled", async () => {
  await renderReview()
  const monthly = screen.getByRole("link", { name: /monthly.*3 USD/i })
  const annual = screen.getByRole("link", { name: /annual.*29 USD.*save USD 7/i })
  for (const [link, plan] of [[monthly, "monthly"], [annual, "annual"]] as const) {
    const url = new URL(link.getAttribute("href")!)
    expect(url.origin + url.pathname).toBe("https://wa.me/94750888750")
    expect(url.searchParams.get("text")).toContain(`${plan} Premium plan`)
  }
  expect(screen.getByRole("link", { name: /whatsapp/i })).toHaveAttribute("href", "https://wa.me/94750888750")
})

it("enables both Checkout choices for a confirmed member under review when Stripe is configured", async () => {
  stripeConfiguration.mockReturnValue({ mode: "test" })
  await renderReview()
  expect(screen.getByRole("button", { name: /monthly.*3 USD/i })).toBeEnabled()
  expect(screen.getByRole("button", { name: /annual.*29 USD/i })).toBeEnabled()
})

it("omits payment options for suspended accounts", async () => {
  await renderReview("suspended")
  expect(screen.queryByRole("heading", { name: "Iruvar Premium" })).not.toBeInTheDocument()
})

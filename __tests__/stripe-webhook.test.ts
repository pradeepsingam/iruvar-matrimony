// @vitest-environment node
import Stripe from "stripe"
import { afterEach, describe, expect, it, vi } from "vitest"
import { POST } from "@/app/api/stripe/webhook/route"

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: vi.fn(() => { throw new Error("Unexpected database access") }),
}))

const secret = "whsec_local_test_fixture"
const payload = JSON.stringify({ id: "evt_example", type: "unhandled.example", livemode: false })

function webhookRequest(signature?: string) {
  return new Request("http://localhost/api/stripe/webhook", {
    method: "POST",
    headers: signature ? { "stripe-signature": signature } : {},
    body: payload,
  })
}

function configure(mode = "test") {
  vi.stubEnv("STRIPE_BILLING_MODE", mode)
  vi.stubEnv("STRIPE_SECRET_KEY", `rk_${mode}_fixture`)
  vi.stubEnv("STRIPE_PREMIUM_MONTHLY_PRICE_ID", "price_month")
  vi.stubEnv("STRIPE_PREMIUM_ANNUAL_PRICE_ID", "price_year")
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", secret)
}

function validSignature() {
  return new Stripe("rk_test_fixture").webhooks.generateTestHeaderString({ payload, secret })
}

afterEach(() => vi.unstubAllEnvs())

describe("Stripe webhook authentication", () => {
  it("rejects missing and bad signatures", async () => {
    configure()
    expect((await POST(webhookRequest())).status).toBe(400)
    expect((await POST(webhookRequest("t=123,v1=invalid"))).status).toBe(400)
  })

  it("accepts a correctly signed sandbox event without touching billing for unhandled types", async () => {
    configure()
    expect((await POST(webhookRequest(validSignature()))).status).toBe(204)
  })

  it("rejects sandbox events on the live endpoint", async () => {
    configure("live")
    expect((await POST(webhookRequest(validSignature()))).status).toBe(400)
  })
})

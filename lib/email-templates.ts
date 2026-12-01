// Branded transactional email layout (the look of the original OTP email).

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "")
}

interface BrandedEmail {
  title: string
  /** Paragraphs of trusted HTML, shown above the highlight box */
  intro: string[]
  /** The dashed highlight box (verification code, profile ID, ...) */
  highlight?: { label: string; value: string; monospace?: boolean }
  /** Label/value rows shown under the box. Values are escaped. */
  details?: { label: string; value: string }[]
  cta?: { label: string; url: string }
  note?: string
}

export function brandedEmailHtml({ title, intro, highlight, details, cta, note }: BrandedEmail) {
  const detailRows = details?.length
    ? `<table class="details" role="presentation">${details
        .map((d) => `<tr><td class="details-label">${escapeHtml(d.label)}</td><td class="details-value">${escapeHtml(d.value)}</td></tr>`)
        .join("")}</table>`
    : ""

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f6f9fc; margin: 0; padding: 30px 15px; }
    .container { max-width: 560px; margin: 0 auto; background-color: #ffffff; padding: 36px 30px; border-radius: 12px; box-shadow: 0 4px 14px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; }
    .header { text-align: center; margin-bottom: 24px; }
    .brand { font-size: 26px; font-weight: 800; color: #831843; letter-spacing: 0.5px; }
    h1 { color: #0f172a; font-size: 22px; margin-top: 0; margin-bottom: 14px; font-weight: 700; text-align: center; }
    p { color: #475569; font-size: 15px; line-height: 1.6; margin-top: 0; margin-bottom: 20px; }
    .otp-box { background-color: #fdf2f8; border: 2px dashed #f472b6; border-radius: 10px; padding: 20px; text-align: center; margin: 24px 0; }
    .otp-label { font-size: 12px; text-transform: uppercase; letter-spacing: 1.5px; color: #9d174d; font-weight: 700; margin-bottom: 8px; }
    .otp-code { font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #831843; font-family: ui-monospace, Menlo, Consolas, monospace; margin: 0; word-break: break-all; }
    .highlight-text { font-size: 22px; font-weight: 800; color: #831843; margin: 0; word-break: break-all; }
    .details { width: 100%; border-collapse: collapse; margin: 0 0 24px; font-size: 14px; }
    .details td { padding: 8px 0; border-bottom: 1px solid #f1f5f9; vertical-align: top; }
    .details-label { color: #64748b; width: 40%; }
    .details-value { color: #0f172a; font-weight: 600; }
    .cta { text-align: center; margin: 28px 0 8px; }
    .cta a { display: inline-block; background-color: #831843; color: #ffffff !important; text-decoration: none; font-weight: 700; font-size: 15px; padding: 12px 28px; border-radius: 8px; }
    .divider { border-top: 1px solid #e2e8f0; margin: 28px 0; }
    .footer { color: #94a3b8; font-size: 13px; text-align: center; line-height: 1.5; margin: 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="brand">Iruvar</div>
    </div>
    <h1>${escapeHtml(title)}</h1>
    ${intro.map((p) => `<p>${p}</p>`).join("\n    ")}
    ${
      highlight
        ? `<div class="otp-box">
      <div class="otp-label">${escapeHtml(highlight.label)}</div>
      <p class="${highlight.monospace ? "otp-code" : "highlight-text"}">${escapeHtml(highlight.value)}</p>
    </div>`
        : ""
    }
    ${detailRows}
    ${cta ? `<div class="cta"><a href="${escapeHtml(cta.url)}">${escapeHtml(cta.label)}</a></div>` : ""}
    ${note ? `<p style="font-size: 14px; color: #64748b; text-align: center;">${note}</p>` : ""}
    <div class="divider"></div>
    <p class="footer">&copy; ${new Date().getFullYear()} Iruvar Matrimony. All rights reserved.</p>
  </div>
</body>
</html>
`
}

export function otpEmailHtml(otp: string) {
  return brandedEmailHtml({
    title: "Verify Your Email Address",
    intro: [
      "Thank you for registering with Iruvar! To complete your registration and secure your matrimonial account, please enter the following verification code:",
    ],
    highlight: { label: "Verification Code", value: otp, monospace: true },
    note: "This code will expire in 15 minutes. If you did not create an account, you can safely ignore this email.",
  })
}

export function profileApprovedEmailHtml({ firstName, publicId }: { firstName: string | null; publicId: string }) {
  const greeting = firstName ? `Dear ${escapeHtml(firstName)},` : "Hello,"
  return brandedEmailHtml({
    title: "Your Profile Has Been Approved",
    intro: [
      greeting,
      "Good news! Our team has reviewed and verified your Iruvar profile. It is now live, and you can browse matches, send interests and receive interests from other verified members.",
    ],
    highlight: { label: "Your Profile ID", value: publicId, monospace: true },
    cta: { label: "Go to My Dashboard", url: `${siteUrl()}/member/dashboard` },
    note: "Tip: profiles with a clear photo and complete partner preferences get the best matches.",
  })
}

export function newRegistrationEmailHtml({
  email,
  profileCreatedFor,
  gender,
  registeredAt,
}: {
  email: string
  profileCreatedFor: string | null
  gender: string | null
  registeredAt: Date
}) {
  return brandedEmailHtml({
    title: "New Member Registration",
    intro: ["A new account has just been registered on Iruvar. The member will verify their email and complete their profile before it reaches the verification queue."],
    highlight: { label: "Registered Email", value: email },
    details: [
      { label: "Profile created for", value: profileCreatedFor || "Not given" },
      { label: "Gender", value: gender || "Not given" },
      { label: "Registered at", value: registeredAt.toUTCString() },
    ],
    cta: { label: "Open Admin Panel", url: `${siteUrl()}/admin/verification` },
  })
}

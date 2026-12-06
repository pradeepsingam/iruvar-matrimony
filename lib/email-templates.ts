export function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")
}
export function siteUrl() { return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "") }
export interface BrandedEmail {
  title: string
  intro: string[]
  highlight?: { label: string; value: string; monospace?: boolean }
  details?: { label: string; value: string }[]
  cta?: { label: string; url: string }
  note?: string
}
export function brandedEmailHtml({ title, intro, highlight, details, cta, note }: BrandedEmail) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta http-equiv="X-UA-Compatible" content="IE=edge"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;background-color:#fbf8f2;font-family:Arial,Helvetica,sans-serif;color:#3e3331;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="#fbf8f2" style="padding-top:32px;padding-bottom:32px;padding-left:16px;padding-right:16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e2d9cc;"><tr><td bgcolor="#ffffff" style="padding-top:32px;padding-bottom:32px;padding-left:28px;padding-right:28px;">
<p style="font-family:Georgia,serif;font-size:28px;line-height:1.3;color:#69131f;margin-top:0;margin-bottom:28px;">Iruvar</p>
<h1 style="font-family:Arial,Helvetica,sans-serif;font-size:22px;line-height:1.4;color:#571724;margin-top:0;margin-bottom:20px;">${escapeHtml(title)}</h1>
${intro.map(p => `<p style="font-size:15px;line-height:1.7;color:#544943;margin-top:0;margin-bottom:16px;">${p}</p>`).join("")}
${highlight ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#f5eee4" align="center" style="padding-top:20px;padding-bottom:20px;padding-left:12px;padding-right:12px;"><p style="font-size:12px;line-height:1.5;color:#71645d;margin-top:0;margin-bottom:8px;">${escapeHtml(highlight.label)}</p><p class="${highlight.monospace ? "otp-code" : "highlight-text"}" style="font-family:${highlight.monospace ? "Consolas,monospace" : "Arial,Helvetica,sans-serif"};font-size:28px;line-height:1.5;color:#69131f;margin:0;letter-spacing:${highlight.monospace ? "4px" : "0"};">${escapeHtml(highlight.value)}</p></td></tr></table>` : ""}
${details?.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px;">${details.map(d => `<tr><td style="font-size:13px;line-height:1.6;color:#71645d;padding-top:8px;padding-bottom:8px;vertical-align:top;">${escapeHtml(d.label)}</td><td style="font-size:13px;line-height:1.6;color:#3e3331;padding-top:8px;padding-bottom:8px;padding-left:16px;overflow-wrap:anywhere;">${escapeHtml(d.value)}</td></tr>`).join("")}</table>` : ""}
${cta ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;"><tr><td bgcolor="#69131f"><a href="${escapeHtml(cta.url)}" style="display:inline-block;padding-top:14px;padding-bottom:14px;padding-left:24px;padding-right:24px;font-size:14px;line-height:1.5;color:#ffffff;text-decoration:none;">${escapeHtml(cta.label)}</a></td></tr></table>` : ""}
${note ? `<p style="font-size:13px;line-height:1.7;color:#71645d;margin-top:24px;margin-bottom:0;">${note}</p>` : ""}
<p style="font-size:12px;line-height:1.6;color:#71645d;border-top:1px solid #e2d9cc;padding-top:20px;margin-top:28px;margin-bottom:0;">© ${new Date().getFullYear()} Iruvar · Tamil matrimony for Sri Lankans worldwide</p>
</td></tr></table></td></tr></table></body></html>`
}
export function brandedEmailText(email: BrandedEmail) {
  const plain = (s: string) => s.replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/g, "$2 ($1)").replace(/<[^>]*>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&")
  return [email.title, ...email.intro.map(plain), email.highlight && `${email.highlight.label}: ${email.highlight.value}`, ...(email.details ?? []).map(d => `${d.label}: ${d.value}`), email.cta && `${email.cta.label}: ${email.cta.url}`, email.note && plain(email.note)].filter(Boolean).join("\n\n")
}
export function otpEmailHtml(otp: string) {
  return brandedEmailHtml({ title: "Verify Your Email Address", intro: ["Enter this code in Iruvar to verify your email address."], highlight: { label: "Verification code", value: otp, monospace: true }, note: "This code will expire in 15 minutes. Do not share it. If you did not register, ignore this email." })
}
export function profileApprovedEmailHtml({ firstName, publicId }: { firstName: string | null; publicId: string }) {
  return brandedEmailHtml({ title: "Your Profile Has Been Approved", intro: [firstName ? `Dear ${escapeHtml(firstName)},` : "Hello,", "Your profile is now visible to verified members. You can browse matches and express interest."], highlight: { label: "Your profile ID", value: publicId }, cta: { label: "View your dashboard", url: `${siteUrl()}/member/dashboard` } })
}
export function newRegistrationEmailHtml({ email, profileCreatedFor, gender, registeredAt }: { email: string; profileCreatedFor: string | null; gender: string | null; registeredAt: Date }) {
  return brandedEmailHtml({ title: "New Member Registration", intro: ["A member has verified their email address and can now complete their profile."], details: [{ label: "Email", value: email }, { label: "Profile created for", value: profileCreatedFor || "Not given" }, { label: "Gender", value: gender || "Not given" }, { label: "Registered at", value: registeredAt.toUTCString() }], cta: { label: "View registrations", url: `${siteUrl()}/admin/members` } })
}

import { brandedEmailHtml, brandedEmailText, escapeHtml, siteUrl, type BrandedEmail } from "@/lib/email-templates"

export function notificationEmail(type: string, payload: Record<string, any>) {
  const profileId = String(payload.public_id || "")
  let email: BrandedEmail
  let subject: string
  const dashboard = { label: "Open Iruvar", url: `${siteUrl()}/member/dashboard` }
  switch (type) {
    case "account_verified":
      subject = "Your Iruvar account is verified"
      email = { title: "Email verified", intro: ["Your email address is verified. Complete your profile and partner preferences to continue."], details: [{ label: "Account email", value: payload.email }], cta: { label: "Complete your profile", url: `${siteUrl()}/onboarding` } }; break
    case "admin_registration":
      subject = "New verified registration — Iruvar"
      email = { title: "New verified registration", intro: ["A member has verified their email and can now complete their profile."], details: [{ label: "Email", value: payload.email }, { label: "Profile for", value: payload.profile_created_for || "Not given" }, { label: "Gender", value: payload.gender || "Not given" }, { label: "Registered at", value: payload.registered_at || "Not given" }], cta: { label: "View members", url: `${siteUrl()}/admin/members` } }; break
    case "profile_submitted":
      subject = "We received your Iruvar profile"
      email = { title: "Profile submitted for review", intro: ["Our team will review your profile and documents. We’ll email you when the review is complete."], highlight: { label: "Profile ID", value: profileId }, cta: dashboard }; break
    case "admin_submission":
      subject = `Profile awaiting review — ${profileId}`
      email = { title: "Profile awaiting review", intro: ["A member submitted their profile and documents for verification."], highlight: { label: "Profile ID", value: profileId }, cta: { label: "Review profile", url: `${siteUrl()}/admin/members/${encodeURIComponent(payload.profile_id)}` } }; break
    case "profile_approved":
      subject = "Your Iruvar profile is approved"
      email = { title: "Profile approved", intro: ["Your profile is now visible to verified members. You can browse profiles and express interest."], highlight: { label: "Profile ID", value: profileId }, cta: dashboard }; break
    case "profile_rejected":
      subject = "Your Iruvar profile needs attention"
      email = { title: "Profile review update", intro: ["Your profile has not been approved. Sign in and contact our team to find out what needs to be updated."], highlight: { label: "Profile ID", value: profileId }, cta: dashboard }; break
    case "account_suspended":
      subject = "Your Iruvar account status has changed"
      email = { title: "Account suspended", intro: ["Your profile is no longer visible to members. Contact our support team if you need help with this decision."], cta: { label: "Contact support", url: `${siteUrl()}/contact` } }; break
    case "interest_received":
      subject = "You received an interest on Iruvar"
      email = { title: "New interest received", intro: ["A member has expressed interest in your profile. Sign in to review the interest and contact our team if you’d like to proceed."], cta: { label: "View received interests", url: `${siteUrl()}/member/interests/received` } }; break
    case "admin_interest":
      subject = "New member interest — Iruvar"
      email = { title: "New interest", intro: ["A member expressed interest in another profile. Review it in the admin panel."], cta: { label: "Review interests", url: `${siteUrl()}/admin/interests` } }; break
    case "interest_status": {
      const statuses: Record<string, string> = { accepted: "accepted", declined: "declined", rejected: "declined", contacted: "marked as contacted", closed: "closed" }
      const status = statuses[payload.status] || "updated"
      subject = "Your Iruvar interest was updated"
      email = { title: "Interest updated", intro: [`An interest involving your profile has been ${escapeHtml(status)}. Sign in for details or contact the team.`], cta: { label: "View interests", url: `${siteUrl()}/member/interests` } }; break
    }
    case "new_match":
      subject = "A new profile matches your Iruvar preferences"
      email = { title: "New suggested match", intro: ["A newly approved profile matches your saved partner preferences. Sign in to review the profile."], highlight: { label: "Profile ID", value: profileId }, cta: { label: "View profile", url: `${siteUrl()}/member/search/${encodeURIComponent(profileId)}` } }; break
    default: throw new Error("Unsupported email notification")
  }
  if (type === "new_match" || type === "interest_received" || type === "interest_status") {
    email.note = `Change these email preferences in <a href="${escapeHtml(siteUrl())}/member/settings#email-notifications" style="color:#69131f;">account settings</a>. Verification and security emails remain enabled.`
  }
  return { subject, html: brandedEmailHtml(email), text: brandedEmailText(email) }
}

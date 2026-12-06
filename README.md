# Iruvar

Sri Lankan Tamil matrimony, adapted from the True Bandham project with the original burgundy, gold, and ivory palette. Includes public pages, registration, member profiles, interests, manual verification, and an admin area.

## Local development

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Public pages can be previewed without backend credentials; member counts and featured profiles remain empty until connected.

## Connect Iruvar services

Use a separate Supabase project and apply the SQL files in `supabase/` in migration order. Fill `.env.local` with that project's URL, anon key, and service-role key. Configure Supabase Auth redirect URLs for your local and production site URLs.

For email, use the verified sender `Iruvar <noreply@iruvar.lk>`, reply address `support@iruvar.lk`, and admin recipient `support@iruvar.lk`. Set the support phone and office details in admin settings before launch.

Create Iruvar's own public media and private document buckets in Cloudflare R2 and configure the R2 variables. Set `NEXT_PUBLIC_SITE_URL` to your confirmed domain before publishing. `cloudflare.config.ts` uses the `iruvar-production` Worker name; configure its secrets separately.

The source repository included tracked service credentials. They have been removed from the current configuration and helper scripts, but remain in upstream Git history and should be rotated by the source project's owner.

## Checks

```sh
npm run typecheck
npm test
npm run lint
npm run build
```

## Email verification and notifications

Apply `supabase/migrations/20261206000000_email_notifications.sql` to the Iruvar project. It queues future events only; existing members are not backfilled or emailed. Queue tables and functions are restricted to the service role. Member preferences allow each signed-in member to opt out of match and interest emails.

In Supabase Authentication:

- Enable email confirmation and keep unverified email sign-in disabled.
- Configure custom SMTP: `smtp.resend.com`, port `465`, user `resend`, password from `RESEND_API_KEY`, sender `noreply@iruvar.lk`, name `Iruvar`, minimum resend interval `60` seconds.
- Set Email OTP expiration to `900` seconds and keep OTP length at `8` digits.
- Use `supabase/templates/confirmation.html` for Confirm signup, subject `Your Iruvar verification code`. This template contains `{{ .Token }}`; do not replace it with a confirmation link.
- Use `supabase/templates/recovery.html` for Reset password, subject `Reset your Iruvar password`. Enable password-changed and email-changed security notifications.
- Set Site URL to `https://iruvar.lk` and allow `https://iruvar.lk/api/auth/callback` and `https://iruvar.lk/api/auth/callback?next=/reset-password` as redirect URLs. Add localhost redirects only for local development.

Set `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO`, `ADMIN_NOTIFY_EMAIL`, and a random `CRON_SECRET` as production Worker secrets. Do not add private credentials to Vite `define`, public variables, or Git. The main Worker enables `nodejs_compat_populate_process_env` for runtime access.

Deploy the scheduler separately from its `workers/` directory with `npx cf deploy`; `workers/cloudflare.config.ts` defines its schedule. Its `CRON_SECRET` must match the main Worker.

The scheduler in `workers/notifications-scheduler.ts` calls `POST /api/cron/notifications` every five minutes with a bearer `CRON_SECRET` matching the main Worker. It sends up to six queued notifications per run, at least 600ms apart. Increase frequency or batch capacity deliberately as membership grows. Admins can inspect the latest 50 jobs at `/admin/email`.

Notifications cover verified registration (member and support), profile submission (member and support), approval, rejection, suspension, received interests, interest status changes, and new suggested matches. New matches require a newly approved visible profile, an active verified recipient, saved partner preferences, and at least a 75% match score. Each pair is notified once. Destinations always use the verified Auth email, never editable profile contact fields. Emails link to authenticated pages and omit private documents, bios, contact numbers, and admin notes.

Provider failures retry with the same idempotency key, up to six attempts within 23 hours. Failed jobs remain visible for investigation; they are not automatically replayed beyond the provider's idempotency window. OTP delivery stays with Supabase Auth and uses its own expiry, resend limits, and single-use validation. Password recovery and security notifications also use Supabase SMTP.

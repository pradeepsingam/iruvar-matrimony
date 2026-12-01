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

For email, configure Resend and a verified `EMAIL_FROM` sender plus `ADMIN_NOTIFY_EMAIL`. Set the support email, phone, and office details in admin settings before launch. The default support email uses the reserved `iruvar.example` domain until configured.

Create Iruvar's own public media and private document buckets in Cloudflare R2 and configure the R2 variables. Set `NEXT_PUBLIC_SITE_URL` to your confirmed domain before publishing. `cloudflare.config.ts` uses the `iruvar-production` Worker name; configure its secrets separately.

The source repository included tracked service credentials. They have been removed from the current configuration and helper scripts, but remain in upstream Git history and should be rotated by the source project's owner.

## Checks

```sh
npm run typecheck
npm test
npm run lint
npm run build
```

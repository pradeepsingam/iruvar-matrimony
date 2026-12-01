# Iruvar Security Model

## Authentication & Sessions
- **Supabase Auth**: Iruvar utilizes Supabase Auth for all session management.
- **Cookies**: Sessions are stored in HTTP-only, secure cookies (in production) handled via `@supabase/ssr`.
- **OTP**: Registration requires email OTP verification. OTP resend is protected by implicit Supabase rate limits (typically 1 per 60s per email).
- **Cloudflare Turnstile**: Implemented on the server-side for Registration and Forgot Password actions to prevent bot abuse. The frontend must supply `cf-turnstile-response` in the `FormData`.

## Authorization & Roles
- **Permissions Framework**: Role checks are centralized in `lib/permissions.ts`. `requireAdmin()` strictly validates that the JWT contains `'role': 'admin'`.
- **Member Verification**: `lib/member-auth.ts` provides `requireVerifiedMember()`, which guarantees the session belongs to a user who has a profile with `verification_status = 'verified'` and `account_status = 'active'`.
- **Route Handlers & Server Actions**: Every mutation action validates authorization via these helpers before executing any database operation.

## Row Level Security (RLS)
The database operates under strict RLS policies (defined in `20260928000001_rls_and_seed.sql`):
- **Profiles**: Public data is readable by all authenticated users, but `owner_user_id` can only update their own profile. Members cannot update `verification_status` or `account_status` (these are secured by admin-only triggers or RLS).
- **Private Data (`profile_private`)**: `contact_email`, `phone`, and `address` are completely restricted. Only the profile owner and Admins can `SELECT` this data.
- **Admin Notes (`admin_notes`)**: Strictly restricted to Admin roles.
- **Interests/Favourites**: Users can only insert/delete their own interests and favourites.

## File Security & Privacy
- **R2 Storage**: Profile photos and verification documents are stored in separate Cloudflare R2 buckets.
- **Public vs Private**: The `media` bucket is public for approved profile pictures, while the `secure` bucket is entirely private. Verification documents are uploaded to the secure bucket and can only be accessed via signed URLs or backend proxies restricted to Admins.

## Web Security (Headers)
Next.js is configured (`next.config.ts`) to return strict security headers:
- `X-Frame-Options: DENY` (prevents Clickjacking)
- `X-Content-Type-Options: nosniff` (MIME-sniffing protection)
- `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` (HSTS)
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), browsing-topics=()`

## Secret Handling
- No secrets (`TURNSTILE_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`) are exposed to the client bundle. Only `NEXT_PUBLIC_` prefixed variables are exposed to the client browser.

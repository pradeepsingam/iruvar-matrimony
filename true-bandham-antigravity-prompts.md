# Iruvar — Antigravity Build Prompts

Use these prompts **one at a time, in order**.

The goal is to keep each Antigravity task bounded, testable, and easy to review.

---

## Prompt 0 — Establish the Project Rules

```text
We are building a production-ready Sri Lankan Tamil matrimony platform called Iruvar.

Domain:
http://localhost:3000

Before writing application features, create an AGENTS.md file at the project root containing the permanent engineering and UI rules below. Read and obey AGENTS.md before every future task in this repository.

PROJECT STACK

- Next.js with App Router and TypeScript
- Cloudflare Workers runtime
- vinext for Next.js on Cloudflare Workers
- Tailwind CSS
- Supabase PostgreSQL
- Supabase Auth
- Supabase Row Level Security
- Cloudflare R2 for all uploaded files
- Resend SMTP for Supabase authentication emails / OTP
- Resend API for application transactional emails
- Cloudflare Turnstile
- React Hook Form
- Zod
- Lucide React icons
- Supabase CLI migrations
- Do not introduce Prisma unless explicitly requested

ARCHITECTURE PRINCIPLES

Supabase Auth:
Who is authenticated?

Supabase PostgreSQL:
What application data exists and what may this user access?

Next.js server layer:
Business rules, authorization, private operations, email triggering and matching logic.

Cloudflare R2:
Profile photos, horoscope files and verification documents.

Resend:
Authentication email transport and transactional application emails.

Cloudflare:
Workers runtime, DNS, SSL, WAF, Turnstile and rate limiting.

IMPORTANT DOMAIN RULE

A login account and a matrimonial profile are separate entities.

A profile may:
1. belong to a self-registered Supabase Auth user,
2. be created by an admin without an auth account,
3. later be linked to an auth user.

Do not make profiles depend on always having owner_user_id.

MEMBER LIFECYCLE

Registration:
draft
completed

Profile verification:
draft
admin_pending
verified
rejected

Account status:
active
suspended
deleted

Email verification must remain separate from admin/profile verification.

Only verified + active + searchable profiles can appear to members.

ADMIN-CREATED PROFILE

Admin can create a matrimonial profile without email OTP.
Admin can mark it verified and active.
owner_user_id may remain NULL.
It must be possible to link the profile to an auth account later.

INTEREST FLOW

Member A sends interest to Member B.

The system must:
- validate both profiles
- prevent duplicate interests
- persist the interest in the database
- notify Member B by email
- notify admin by email with both profile references
- tell Member B to contact Iruvar support
- never automatically expose private contact information

Admin then manages the relationship offline.

UI / UX DIRECTIVE

The interface must look handcrafted and agency-grade.

Never use:
- Inter
- Roboto
- emoji as UI icons
- generic AI-style gradients
- excessive shadows
- giant rounded cards
- rounded-3xl
- unnecessarily pill-shaped buttons
- uniform bento grids
- default indigo/violet/cyan/slate branding
- vague startup copy
- decorative effects that have no functional purpose

Use Lucide icons.

Use thin structural borders instead of heavy shadows.

Intentionally vary layout proportions where appropriate, for example 8/4 rather than 6/6.

Use strong typography contrast:
- large, tightly tracked display headings
- small uppercase widely tracked metadata where appropriate

Use restrained radii:
- rounded-md
- rounded-lg

Use subtle hover/focus states without scaling or glowing.

TRUE BANDHAM COLOR SYSTEM

Primary:
#69131F

Primary dark:
#561019

Secondary gold:
#C79A31

Secondary dark:
#A47F28

Background:
#FBF9F6

Surface:
#FFFFFF

Primary text:
#262326

Muted text:
#746D6F

Border:
#E8E2DF

Map these to semantic CSS variables.
Do not use arbitrary Tailwind brand colors.

PUBLIC UI

Warm, editorial, premium matrimonial experience.
Image-led where appropriate.
Should feel culturally suitable for Sri Lankan Tamil matrimonial users.
It must not look like a dating/swipe app.

ADMIN UI

Functional, compact, structured and information-dense.
Left sidebar.
Top utility bar.
Thin borders.
Minimal shadows.
Clear tables and status badges.

SECURITY RULES

Never expose:
- SUPABASE_SERVICE_ROLE_KEY
- RESEND_API_KEY
- TURNSTILE_SECRET_KEY
- R2 private credentials

Never rely on client-side authorization.

Every sensitive Server Action / Route Handler must perform server-side authentication and authorization.

Use RLS as an additional enforcement layer.

Never expose private phone/email/address information through general profile queries.

Do not make private R2 buckets public.

Never store uploaded file URLs as canonical database values.
Store R2 object keys.

DEVELOPMENT RULES

- Do not invent credentials.
- Put required secrets in .env.example with placeholder values.
- Do not silently change architecture.
- Do not implement future stages unless requested.
- Do not leave TypeScript errors.
- Run lint/typecheck/build after meaningful changes.
- Fix errors caused by your work before finishing.
- Do not delete existing working functionality without justification.
- Prefer small reusable modules over giant components.
- Server Components by default.
- Use Client Components only where interactivity requires them.
- Validate all external input with Zod.
- Keep business logic outside presentation components.
- Keep authorization logic centralized.
- Database schema changes must use migrations.

At the end of every task:
1. list files created or modified,
2. list commands/tests executed,
3. state whether they passed,
4. explain any remaining manual setup,
5. stop and wait for the next instruction.

For this task only:
Create AGENTS.md with these rules.
Inspect the repository.
Do not build application functionality yet.
Report the current repository state and recommended next command.
```

---

## Prompt 1 — Scaffold Iruvar

```text
Read AGENTS.md first.

Now scaffold the Iruvar application foundation.

Do not implement business features yet.

OBJECTIVE

Create a clean production-ready Next.js application architecture for:

- public website
- authentication
- onboarding
- member dashboard
- admin dashboard
- API/route handlers

Use the currently supported versions of the chosen libraries that are compatible with Next.js + Cloudflare Workers + vinext. Verify compatibility from official documentation if needed.

Create the application structure:

app/
  (public)/
  (auth)/
  onboarding/
  member/
  admin/
  api/

components/
  ui/
  public/
  member/
  admin/
  forms/

lib/
  auth/
  supabase/
  r2/
  resend/
  matching/
  permissions/
  validation/
  utils/

actions/
schemas/
supabase/migrations/

Set up:

- TypeScript strict mode
- Tailwind
- Lucide React
- React Hook Form
- Zod
- Supabase JS client
- Supabase SSR integration
- Resend package
- Cloudflare Workers / vinext configuration

Create semantic CSS variables for the Iruvar palette defined in AGENTS.md.

Create a restrained typography system without Inter or Roboto. Choose a high-quality display/body pairing suitable for a premium South Asian matrimonial platform and ensure it works correctly with Next.js.

Create:

- root layout
- public layout
- auth layout
- member layout
- admin layout
- placeholder route pages only

Do not create fake dashboards or fake data yet.

Create .env.example containing placeholders only for:

NEXT_PUBLIC_SITE_URL
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
RESEND_API_KEY
NEXT_PUBLIC_TURNSTILE_SITE_KEY
TURNSTILE_SECRET_KEY

Add Cloudflare R2 binding placeholders for:

MEDIA_BUCKET
SECURE_BUCKET

Acceptance criteria:

- application boots locally
- TypeScript passes
- lint passes
- production build passes
- no credentials committed
- no generic AI-looking UI
- no business functionality implemented prematurely

Stop when the foundation is complete.
```

---

## Prompt 2 — Build the Database Schema

```text
Read AGENTS.md first.

Implement the initial Supabase PostgreSQL schema using SQL migration files.

Do not build UI in this task.

We need these core concepts:

1. matrimonial profiles
2. private profile/contact information
3. education
4. employment
5. family information
6. horoscope
7. partner preferences
8. profile photos
9. favourites
10. interests
11. verification reviews
12. admin notes
13. profile status history
14. audit logs
15. notifications
16. email logs
17. verification documents
18. administrative roles
19. reference/taxonomy tables

Important:
A profile is separate from auth.users.

profiles.owner_user_id must be nullable.

Use UUID primary keys internally.

profiles must also have a unique human-readable public_id such as:
TB000001

Create an appropriate safe mechanism for generating public profile IDs.

PROFILE STATUS

registration_status:
draft
completed

verification_status:
draft
admin_pending
verified
rejected

account_status:
active
suspended
deleted

Store created_at and updated_at where appropriate.

Profiles need fields covering at least:

profile_created_for
gender
first_name
last_name
date_of_birth
marital_status
height_cm
mother_tongue
religion
denomination
community
sub_community
current_country
current_district
current_city
hometown
family_origin
bio
expectations_text
registration_step
registration_completed_at
searchable
profile_completion
verified_at
verified_by
deleted_at

Keep sensitive contact information separate in profile_private.

PARTNER PREFERENCES

Support:
age range
height range
marital statuses
religions
communities
countries
districts
education levels
occupations
mother tongues
relocation
horoscope requirement
diet
smoking
drinking

INTERESTS

Include:
sender_profile_id
receiver_profile_id
status
admin_status
created_at
receiver_notified_at
admin_notified_at
contacted_at
resolved_at

Prevent duplicate sender → receiver interests with a database constraint.

FAVOURITES

Prevent duplicate favourites.

ADMINISTRATION

Create a role model supporting:
member
staff
admin
super_admin

Create audit logging structures.

REFERENCE DATA

Create normalized/reference tables where useful for:
religions
denominations
communities
education levels
occupations
countries
Sri Lankan districts
mother tongues

Do not over-normalize simple scalar data unnecessarily.

INDEXING

Add indexes needed for common search filters:
status
gender
DOB
country
district
religion
community
created_at

RLS

Create an initial secure RLS model.

Members may:
- access their own draft/private profile where appropriate
- update permitted fields on their own profile
- view approved public data for active + verified + searchable profiles
- manage their own favourites
- create/read permitted interests

Members may NOT:
- self-approve
- alter account status
- read other users' private contact data
- read admin notes
- read verification documents
- change administrative fields

Admin/service operations will use trusted server paths.

Create helpful SQL comments around security-sensitive policies.

Create a seed/reference-data migration only where deterministic reference data is appropriate.

After writing migrations:
- inspect for referential integrity problems
- inspect for privilege/RLS mistakes
- run available migration/database validation
- do not fabricate production data

Stop after database architecture is complete.
```

---

## Prompt 3 — Supabase Authentication + Resend OTP

```text
Read AGENTS.md first.

Implement Iruvar authentication.

Use:
Supabase Auth for authentication and OTP lifecycle.
Resend only as SMTP transport configured through Supabase for authentication email delivery.

Do NOT implement a custom OTP database.

AUTH FLOW

1. User enters email + password.
2. Create Supabase Auth account.
3. Supabase sends a 6-digit verification OTP through Resend SMTP.
4. User enters OTP.
5. Supabase verifies OTP.
6. User obtains authenticated session.
7. Create or locate their draft matrimonial profile.
8. Redirect to onboarding.

Implement:

/register
/verify-email
/login
/forgot-password
/reset-password
/logout behavior

Use Supabase SSR/cookie-based authentication suitable for Next.js App Router.

Create separate browser/server Supabase clients correctly.

Create server-side session helpers.

OTP UI must include:

- six digit input
- masked destination email
- resend OTP button
- cooldown state
- useful validation errors
- loading state
- accessible focus handling

Do not use pill-shaped inputs.
Do not use emoji.
Use the Iruvar visual system.

EMAIL VERIFICATION VS PROFILE VERIFICATION

Email verification means only that the email is confirmed.

Do not mark the matrimonial profile admin-verified after OTP.

After email verification, profile starts as:
registration_status = draft
verification_status = draft

SECURITY

- validate input with Zod
- Turnstile integration should have an abstraction ready, but do not block development if keys are absent locally
- never expose service-role credentials
- authentication decisions must be server verified
- avoid leaking whether unrelated arbitrary email addresses exist where practical

Add route guards so:

unauthenticated:
can access public/auth pages

authenticated but incomplete:
can access onboarding

not admin-approved:
cannot access member directory/dashboard functionality

Run tests/typecheck/lint/build.

Stop when authentication is working.
```

---

## Prompt 4 — Multi-Step Member Registration

```text
Read AGENTS.md first.

Implement the Iruvar multi-step matrimonial profile onboarding.

The user is already authenticated and email verified before entering this flow.

ROUTES / STEPS

01 Personal Details
02 Religion & Community
03 Location
04 Education & Career
05 Family
06 Lifestyle
07 Horoscope
08 About Me
09 Partner Preferences
10 Photos
11 Review & Submit

Requirements:

- Save each completed step to Supabase
- Save & Exit
- Previous
- Continue
- Resume from last saved step after login
- Do not rely on localStorage as the source of truth
- server must validate ownership for every save
- use React Hook Form + Zod
- preserve partially completed profile data
- calculate profile completion sensibly

Personal Details:
profile created for
gender
first name
last name
DOB
marital status
height
mother tongue

Religion:
religion
denomination if applicable
community
sub-community

Location:
current country
district
city/town
hometown
family origin

Education & Career:
highest qualification
degree/field
institution
employment status
occupation
job title
industry
employer
work country
work city
income range
income visibility

Family:
father status/occupation
mother status/occupation
siblings
family location
family values
family description

Lifestyle:
diet
smoking
alcohol

Horoscope:
birth date
birth time
birth place
rasi
nakshatra
dosham
file upload placeholder integration

About:
bio
expectations text

Partner Preferences:
age range
height range
marital status
religion
community
countries
districts
education
occupation
mother tongue
relocation
horoscope requirement
diet/smoking/drinking preferences

Photos:
primary photo
additional photos
maximum six

Review:
show a clean structured preview of entered information.

SUBMISSION

On final submit:

registration_status = completed
verification_status = admin_pending
account_status must NOT be made active solely by user submission
searchable = false
registration_completed_at = now()

Then show:

"Your profile has been submitted for review."

The user may log in while pending but may not browse the member directory.

UI

Create a clear progress indicator.
Do not make eleven giant equal cards.
Use structured sections and intentional spacing.

Make mobile registration excellent.

Do not implement R2 uploads fully yet; prepare interfaces so Prompt 5 can connect them.

Run tests/typecheck/lint/build.

Stop after onboarding is complete.
```

---

## Prompt 5 — Cloudflare R2 Uploads

```text
Read AGENTS.md first.

Implement Cloudflare R2 storage for Iruvar.

Use two private buckets:

MEDIA_BUCKET
SECURE_BUCKET

MEDIA_BUCKET:
profile photos
future public/site media

SECURE_BUCKET:
horoscopes
verification documents
private administrative files

Never make either bucket blindly public.

Store object keys in PostgreSQL, not permanent URLs.

PROFILE PHOTO OBJECT PATTERN

profiles/{profile_uuid}/gallery/{generated_filename}

HOROSCOPE PATTERN

horoscopes/{profile_uuid}/{generated_filename}

Implement secure upload handling compatible with Cloudflare Workers.

Prefer direct browser-to-R2 upload where appropriate so large uploads do not unnecessarily pass through the application worker.

Every upload request must validate:

- authenticated user
- ownership of target profile OR authorized admin
- allowed content type
- allowed file size
- allowed purpose
- generated server-controlled object key

Profile photo limits:

allowed:
image/jpeg
image/png
image/webp

max file:
8 MB

max photos:
6

Persist:
object_key
mime_type
file_size
position
is_primary
visibility
moderation_status
created_at

Photo visibility values:

all_members
interested_only
approved_interests
hidden

For private downloads, implement short-lived authorized access rather than public bucket URLs.

Horoscope access must be authorization-checked.

Add cleanup behavior for:
- failed database save after upload
- deleted/replaced profile photos where safe

Never accept user-controlled arbitrary R2 object paths.

Update the onboarding photo and horoscope steps to use the implementation.

Run tests/typecheck/lint/build.

Stop after R2 storage is operational.
```

---

## Prompt 6 — Admin Shell and Authorization

```text
Read AGENTS.md first.

Build the Iruvar admin application foundation.

ROUTES

/admin/dashboard
/admin/members
/admin/verification
/admin/interests
/admin/matches
/admin/suspended
/admin/email
/admin/enquiries
/admin/content
/admin/audit
/admin/settings

AUTHORIZATION

Roles:
staff
admin
super_admin

Admin routes must use server-side authorization.
Do not rely on hidden sidebar items.

Create reusable permission helpers.

ADMIN VISUAL DIRECTION

- fixed/anchored left navigation on desktop
- compact top utility bar
- surface background #FFFFFF
- application background #FBF9F6
- burgundy active states
- gold only as restrained accent
- 1px structural borders
- little or no shadow
- rounded-md / rounded-lg
- Lucide icons
- dense but readable tables
- responsive navigation for smaller screens

Sidebar sections:

MAIN
Dashboard
Members
Pending Verification
Interests

MATCHMAKING
Match Suggestions
Partner Preferences

MANAGEMENT
Admin Created Profiles
Suspended Profiles
Email Notifications
Reports

WEBSITE
Success Stories
Pages / CMS
Contact Enquiries

SYSTEM
Admin Users
Audit Logs
Settings

Do not implement fake analytics.

Create dashboard query interfaces but display empty/real database states only.

Dashboard cards:

Total Members
Pending Verification
New Registrations
New Interests

Dashboard sections:

Profiles Awaiting Verification
Recent Interests
Recently Activated
Suspended Members

No hardcoded fake values.

Run tests/typecheck/lint/build.

Stop after the admin foundation is complete.
```

---

## Prompt 7 — Admin Profile Management

```text
Read AGENTS.md first.

Implement complete admin profile management.

ADMIN MUST BE ABLE TO:

- list profiles
- search profiles
- filter by status
- open full profile
- edit profile
- approve profile
- reject profile
- request changes
- suspend profile
- reactivate profile
- soft-delete profile

PROFILE REVIEW PAGE

Show clearly separated sections:

Personal Details
Religion & Community
Location
Education
Career
Family
Lifestyle
Horoscope
Photos
Partner Preferences
Private Contact Details
Verification History
Admin Notes

Show:

Public ID
registration source
email verification status
profile verification status
account status
created date
last update

APPROVAL

On approve:

verification_status = verified
account_status = active
searchable = true
verified_at = now()
verified_by = current admin

Create:
- verification review
- profile status history
- audit log
- in-app notification
- transactional approval email

REJECTION

Require reason.
Create audit/history records.
Send appropriate email.

SUSPENSION

Require reason.
Set:
account_status = suspended
searchable = false

Do not delete profile data.

ADMIN NOTES

Create internal notes inaccessible to members.

AUDIT

Every sensitive change must produce an audit event.

ADMIN-CREATED PROFILES

Add:
"Create Member"

Admin can create a profile without OTP.

owner_user_id may be NULL.

Admin may directly mark profile:
verified + active

Do not fabricate an auth user unless admin explicitly chooses to send/assign account access.

Build this production-ready and test permissions carefully.

Stop when admin profile lifecycle management works.
```

---

## Prompt 8 — Member Dashboard + Directory + Search

```text
Read AGENTS.md first.

Implement the verified-member experience.

Only users whose profile is:

registration_status = completed
verification_status = verified
account_status = active

may enter the member area.

MEMBER ROUTES

/member/dashboard
/member/profile
/member/matches
/member/search
/member/favourites
/member/interests/sent
/member/interests/received
/member/preferences
/member/notifications
/member/settings

Member dashboard:

- profile completion
- recommended matches placeholder/query hook
- recently added verified profiles
- received interest count
- sent interest count
- favourites count

DIRECTORY

Members may browse only profiles that are:

verified
active
searchable

Never expose:
email
phone
address
admin notes
verification documents
internal IDs unnecessarily

SEARCH

Implement filters for:

public profile ID
age
gender
country
district
city
religion
community
marital status
education
occupation
height
mother tongue
recently added

Use server-side filtering and pagination.

Do not download the entire member database to the browser.

PROFILE CARD

Show only appropriate public information.

Examples:

TB001279
28 years
Jaffna / Colombo
Software Engineer
religion/community when visible
verification indicator
preference match when available

Actions:

View Profile
Save
Show Interest

Build responsive desktop and mobile interfaces consistent with AGENTS.md.

Run tests/typecheck/lint/build.

Stop after member browsing/search works.
```

---

## Prompt 9 — Matching Engine

```text
Read AGENTS.md first.

Implement the Iruvar rule-based matching engine.

Do NOT use AI or embeddings.

Create a PostgreSQL-oriented matching implementation that can efficiently rank eligible profiles based on a user's partner preferences.

Only candidates that are:

verified
active
searchable

may be considered.

Initial weights:

Age: 20
Religion: 15
Country: 15
District: 10
Community: 10
Education: 10
Marital status: 10
Occupation: 5
Height: 5

Total = 100

If a preference is not applicable / not specified, do not unfairly reduce the score.
Normalize based on applicable weight.

Return:

profile
preference_match_score
matched criteria
non-matched relevant criteria where useful

Create a database function/RPC or efficient SQL implementation such as:

get_profile_matches(profile_uuid, result_limit, result_offset)

Security:

Do not allow arbitrary access to private profile data through this function.
Only eligible member-facing fields should be returned.

Member UI must label the number:

"84% preference match"

Never:
"84% compatible"
"84% marriage compatibility"

Add recommended matches to:
/member/dashboard
/member/matches

Provide a simple explanation such as:

Matches:
Age
Religion
Country
Education

Different:
Preferred district

without making relationship judgments.

Test edge cases:
- missing preferences
- no matches
- same profile exclusion
- suspended profiles
- admin-created profiles
- pagination

Stop when deterministic matching works.
```

---

## Prompt 10 — Interest Workflow + Emails

```text
Read AGENTS.md first.

Implement Iruvar's interest workflow.

MEMBER ACTION

A verified active Member A clicks "Show Interest" on Member B.

SERVER MUST VALIDATE:

- sender authenticated
- sender profile verified
- sender active
- receiver verified
- receiver active
- receiver searchable
- sender != receiver
- no existing identical interest

Persist the interest before sending email.

INTEREST STATUS

pending
contacted
accepted
declined
closed

After creating the interest:

1. send Member B an email
2. send admin an email
3. create in-app notifications as appropriate

MEMBER B EMAIL

Message meaning:

A Iruvar member has expressed interest in your profile.
Please contact the Iruvar support team for assistance.

Do not include private sender contact information.

ADMIN EMAIL

Include safe summaries of both profiles:

sender public ID
sender name
receiver public ID
receiver name
matching score if available
interest timestamp

Provide a secure admin link to review the interest.

Do not put sensitive verification documents in email.

RESEND

Use Resend API from trusted server code.

Create reusable email templates matching Iruvar branding.

Implement delivery logging in email_logs.

ADMIN

/admin/interests

Allow admin to:

view interest
view both profiles
mark contacted
mark accepted
mark declined
mark closed
add internal notes where appropriate

All changes produce audit events.

MEMBER

/member/interests/sent
/member/interests/received

Show status without exposing admin-only internal notes.

Handle email failure correctly:
interest must remain stored even if email delivery fails.
Record delivery failure for retry/admin awareness.

Run tests/typecheck/lint/build.

Stop when the complete interest flow works.
```

---

## Prompt 11 — Favourites + Notifications

```text
Read AGENTS.md first.

Implement favourites and in-app notifications.

FAVOURITES

Verified active members can:

- save eligible profiles
- remove saved profiles
- view /member/favourites

Prevent duplicates at database level.

Do not allow:
- favouriting own profile
- favouriting deleted/suspended/ineligible profiles

NOTIFICATIONS

Implement:

/member/notifications

Notification types initially:

interest_received
profile_approved
profile_rejected
account_suspended
profile_changes_requested

Support:
read/unread
mark one read
mark all read

Admin-generated notifications should come through trusted server actions.

Add a restrained notification indicator to the member navigation.

Do not implement browser push notifications.

Run tests/typecheck/lint/build.

Stop when favourites and notifications work.
```

---

## Prompt 12 — Public Iruvar Website

```text
Read AGENTS.md first.

Build the production-quality public Iruvar website.

This is a Sri Lankan Tamil matrimony platform, not a dating app.

ROUTES

/
about
contact
success-stories
privacy
terms

HOME PAGE STRUCTURE

1. Header
2. Hero
3. Trust / platform statistics using REAL database values only
4. Recently added / featured profiles only if privacy rules permit
5. How Iruvar works
6. Verification / trust section
7. Why choose Iruvar
8. Success stories
9. Registration CTA
10. Footer

HERO

Direction:

"Find a connection built for a lifetime."

Supporting copy should communicate:

- genuine Sri Lankan Tamil matrimonial profiles
- family values
- preferences
- trusted administration
- Sri Lanka + global diaspora

Primary CTA:
Register Free

Secondary CTA:
Browse / Learn More as appropriate based on authentication/privacy rules

Optional quick-search form:

Looking for
Age from/to
Living in Sri Lanka / Overseas

Do not expose private member data publicly.

VISUAL DIRECTION

- warm editorial composition
- asymmetric hero
- premium but restrained
- #FBF9F6 dominant background
- burgundy primary
- gold accent only
- culturally appropriate imagery placeholders/components
- no floating heart spam
- no swipe-app styling
- no gradients unless specifically introduced later by design direction
- no fake success metrics

Use the handcrafted design rules from AGENTS.md strictly.

Ensure:
responsive behavior
SEO metadata
OpenGraph metadata
accessible navigation
correct heading hierarchy
noindex on member/admin/onboarding sections

Run Lighthouse-oriented review where possible.

Stop after the public website is complete.
```

---

## Prompt 13 — Security Hardening

```text
Read AGENTS.md first.

Perform a dedicated security hardening pass on Iruvar.

Do not add new product features.

Review:

AUTHENTICATION
- Supabase session handling
- cookie configuration
- logout
- password reset
- OTP resend abuse

AUTHORIZATION
- every Server Action
- every Route Handler
- member routes
- admin routes
- R2 upload/download access
- profile ownership
- role checks

RLS
Audit every RLS policy.

Explicitly test attempts to:

- read another user's private contact data
- update another profile
- self-approve a profile
- set self to admin
- view admin notes
- view verification documents
- access suspended profiles
- bypass member verification
- invoke admin mutations as member

TURNSTILE

Implement Cloudflare Turnstile server verification for:

registration
forgot password
contact form

Use it on login conditionally or consistently depending on current implementation without making the UX unnecessarily hostile.

RATE LIMITING

Prepare or implement Cloudflare-compatible protections for:

OTP resend
registration
forgot password
contact form
interest creation
uploads
admin authentication

FILE SECURITY

Review:
MIME validation
file size validation
object path generation
signed/private access
IDOR risks
EXIF privacy handling strategy

WEB SECURITY

Review:
XSS
CSRF assumptions
open redirects
unsafe HTML
SQL injection
header configuration
CSP feasibility
clickjacking
referrer policy

SECRETS

Confirm no secret is imported into client bundles.

PRIVACY

Confirm:
member email
phone
address
verification docs
admin notes

cannot leak through member/public API responses.

Generate SECURITY.md documenting:
security model
secret handling
RLS principles
private file handling
incident basics

Run tests/typecheck/lint/build.

Report every issue found and what was fixed.

Stop after security review.
```

---

## Prompt 14 — Automated Testing

```text
Read AGENTS.md first.

Add a pragmatic automated test suite for Iruvar.

Do not rewrite working architecture merely to make tests convenient.

Cover critical flows.

AUTH

- registration validation
- verified/unverified states
- unauthorized member route access
- unauthorized admin access

ONBOARDING

- saving profile steps
- resume behavior
- submission
- cannot self-approve

MEMBER

- directory eligibility
- search filtering
- private field exclusion

MATCHING

- score calculation
- missing preferences
- suspended candidate exclusion
- self exclusion

INTEREST

- successful interest
- duplicate prevention
- self-interest prevention
- suspended sender/receiver rejection
- email failure does not lose database interest

ADMIN

- approval
- rejection
- suspension
- reactivation
- role enforcement

R2

- invalid MIME
- oversized upload
- foreign profile upload attempt
- private file authorization

RLS

Add database/security tests wherever feasible.

Use an appropriate modern test stack compatible with the current Next.js project.

Include a small number of high-value end-to-end tests rather than dozens of brittle UI tests.

Update package scripts so CI can execute:

typecheck
lint
test
build

Run all tests.

Stop when tests pass or clearly document external dependencies preventing execution.
```

---

## Prompt 15 — Deployment Preparation

```text
Read AGENTS.md first.

Prepare Iruvar for staging and production deployment on Cloudflare Workers.

Do not deploy without explicit approval.

TARGET ARCHITECTURE

Next.js
→ vinext
→ Cloudflare Workers

Supabase:
PostgreSQL + Auth

Cloudflare:
Workers
R2
Turnstile
DNS/WAF

Resend:
SMTP + transactional API

ENVIRONMENTS

local
staging
production

Prepare configuration for separate:

Supabase staging / production projects

R2 buckets:

iruvar-staging-media
iruvar-staging-secure

iruvar-media
iruvar-secure

Review wrangler configuration.

Create DEPLOYMENT.md covering:

1. Supabase project setup
2. migration deployment
3. Supabase Auth settings
4. Resend SMTP setup
5. Resend domain verification
6. R2 bucket creation
7. Worker bindings
8. environment secrets
9. Turnstile setup
10. Cloudflare domain/DNS
11. staging deployment
12. production deployment
13. rollback procedure
14. post-deployment checks

Configure CI to run:

typecheck
lint
tests
build

Do not store real credentials in GitHub workflows or repository files.

Create a final pre-production checklist.

Run a production build suitable for Cloudflare Workers.

Stop before actual production deployment and report exactly what manual credentials/resources are still required.
```

---

## Prompt 16 — Final Full-Project Audit

```text
Read AGENTS.md and the complete repository.

Act as the lead engineer performing a production-readiness audit of Iruvar.

Do not add speculative features.

Inspect the full application for:

- architectural inconsistencies
- duplicate code
- oversized components
- server/client boundary mistakes
- authorization gaps
- RLS gaps
- TypeScript weaknesses
- unnecessary client-side fetching
- N+1 database queries
- inefficient search queries
- missing indexes
- R2 security problems
- email failure handling
- registration edge cases
- admin workflow gaps
- responsive UI issues
- accessibility issues
- visual inconsistencies with AGENTS.md
- fake/demo data accidentally remaining
- broken empty states
- broken loading states
- broken error states
- SEO issues
- Cloudflare Workers incompatibilities
- exposed secrets
- dead code
- dependency problems

Prioritize findings:

P0 security / data loss
P1 launch blocker
P2 important improvement
P3 polish

Fix P0 and P1 issues that can safely be fixed now.

For P2/P3, document them rather than making broad risky rewrites.

Then run:

typecheck
lint
tests
production build

Create:

docs/PRODUCTION-READINESS.md

containing:

- architecture summary
- deployment dependencies
- known limitations
- security checklist
- release checklist
- post-launch monitoring checklist

Do not claim production readiness unless the checks actually pass.

Stop and provide the final audit result.
```

---

# Recommended Antigravity Workflow

Keep the permanent project rules in:

```text
AGENTS.md
```

Keep the architecture document in:

```text
docs/ARCHITECTURE.md
```

For future prompts, start with:

```text
Read AGENTS.md and docs/ARCHITECTURE.md before making changes.
```

Then give Antigravity only **one bounded engineering objective at a time**.

Recommended execution order:

```text
Prompt 0  → Project rules
Prompt 1  → Application scaffold
Prompt 2  → Database + RLS
Prompt 3  → Authentication + OTP
Prompt 4  → Registration
Prompt 5  → R2 storage
Prompt 6  → Admin shell
Prompt 7  → Admin profile management
Prompt 8  → Member directory/search
Prompt 9  → Matching
Prompt 10 → Interests + emails
Prompt 11 → Favourites + notifications
Prompt 12 → Public website
Prompt 13 → Security hardening
Prompt 14 → Automated tests
Prompt 15 → Deployment preparation
Prompt 16 → Final audit
```

Do not move to the next prompt until the current step passes its checks or any remaining issue is understood.

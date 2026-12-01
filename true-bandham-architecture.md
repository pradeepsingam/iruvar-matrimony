# Iruvar — Complete Architecture

## Overview

Iruvar will be built as a single full-stack Next.js application with clearly separated public, member, admin, authentication, storage, email, and data layers.

The recommended stack is:

- **Frontend / Full-stack framework:** Next.js + TypeScript
- **Runtime / Hosting:** Cloudflare Workers
- **Workers adapter:** vinext
- **Database:** Supabase PostgreSQL
- **Authentication:** Supabase Auth
- **Authorization:** Supabase Row Level Security (RLS) + server-side permission checks
- **File storage:** Cloudflare R2
- **Email OTP delivery:** Supabase Auth → Resend SMTP
- **Transactional emails:** Resend API
- **Bot protection:** Cloudflare Turnstile
- **CDN / DNS / WAF / SSL:** Cloudflare
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Forms:** React Hook Form
- **Validation:** Zod
- **Database migrations:** Supabase CLI

---

# 1. High-Level Architecture

```text
                                   ┌──────────────────────────┐
                                   │       iruvar.com     │
                                   └─────────────┬────────────┘
                                                 │
                                      Cloudflare DNS / WAF
                                                 │
                                 ┌───────────────▼───────────────┐
                                 │      Cloudflare Workers       │
                                 │                               │
                                 │      Next.js / vinext         │
                                 │                               │
                                 │  Public Website               │
                                 │  Registration                 │
                                 │  Member Dashboard             │
                                 │  Admin Panel                  │
                                 │  Server Actions               │
                                 │  Route Handlers               │
                                 └──────┬─────────┬──────────────┘
                                        │         │
                        ┌───────────────┘         └────────────────┐
                        │                                          │
              ┌─────────▼─────────┐                     ┌──────────▼─────────┐
              │     Supabase      │                     │ Cloudflare R2      │
              │                   │                     │                    │
              │ Auth              │                     │ Profile photos     │
              │ PostgreSQL        │                     │ Horoscope files    │
              │ RLS               │                     │ Verification docs  │
              │ DB Functions      │                     │ Private documents  │
              └─────────┬─────────┘                     └────────────────────┘
                        │
                 ┌──────▼──────┐
                 │   Resend    │
                 │             │
                 │ SMTP → OTP  │
                 │ API → App   │
                 │ Emails      │
                 └─────────────┘
```

---

# 2. Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js + TypeScript |
| Rendering | React Server Components |
| Hosting/runtime | Cloudflare Workers |
| Workers adapter | vinext |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Forms | React Hook Form |
| Validation | Zod |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Authorization | Supabase RLS + server guards |
| OTP delivery | Supabase Auth → Resend SMTP |
| Transactional email | Resend API |
| File storage | Cloudflare R2 |
| Bot protection | Cloudflare Turnstile |
| DNS/CDN/WAF | Cloudflare |
| Deployment | GitHub → Cloudflare Workers |
| Database migrations | Supabase CLI |

**Recommendation:** Do not add Prisma initially. Use PostgreSQL directly through Supabase's client, SQL migrations, and database functions where needed.

---

# 3. Application Structure

```text
iruvar/
│
├── app/
│
│   ├── (public)/
│   │   ├── page.tsx
│   │   ├── about/
│   │   ├── contact/
│   │   ├── privacy/
│   │   ├── terms/
│   │   └── success-stories/
│   │
│   ├── (auth)/
│   │   ├── login/
│   │   ├── register/
│   │   ├── verify-email/
│   │   ├── forgot-password/
│   │   └── reset-password/
│   │
│   ├── onboarding/
│   │   ├── personal/
│   │   ├── religion/
│   │   ├── education-career/
│   │   ├── family/
│   │   ├── lifestyle/
│   │   ├── horoscope/
│   │   ├── preferences/
│   │   ├── photos/
│   │   └── review/
│   │
│   ├── member/
│   │   ├── layout.tsx
│   │   ├── dashboard/
│   │   ├── profile/
│   │   ├── matches/
│   │   ├── search/
│   │   ├── favourites/
│   │   ├── interests/
│   │   │   ├── sent/
│   │   │   └── received/
│   │   ├── preferences/
│   │   ├── notifications/
│   │   └── settings/
│   │
│   ├── admin/
│   │   ├── layout.tsx
│   │   ├── dashboard/
│   │   ├── members/
│   │   ├── verification/
│   │   ├── interests/
│   │   ├── matches/
│   │   ├── suspended/
│   │   ├── email/
│   │   ├── enquiries/
│   │   ├── content/
│   │   ├── audit/
│   │   └── settings/
│   │
│   └── api/
│       ├── auth/
│       ├── uploads/
│       ├── webhooks/
│       │   └── resend/
│       └── health/
│
├── components/
│   ├── public/
│   ├── member/
│   ├── admin/
│   ├── forms/
│   └── ui/
│
├── lib/
│   ├── auth/
│   ├── supabase/
│   ├── r2/
│   ├── resend/
│   ├── matching/
│   ├── permissions/
│   ├── validation/
│   └── utils/
│
├── actions/
│   ├── profile.ts
│   ├── interest.ts
│   ├── favourite.ts
│   ├── verification.ts
│   └── admin.ts
│
├── schemas/
│   ├── auth.ts
│   ├── profile.ts
│   ├── preferences.ts
│   └── interest.ts
│
├── supabase/
│   └── migrations/
│
├── public/
│
├── wrangler.jsonc
├── next.config.ts
└── package.json
```

---

# 4. Core Domain Model

A matrimonial profile should **not** be the same thing as a login account.

This allows the admin to create profiles even when the person does not yet have an authenticated account.

```text
Supabase Auth User
       │
       │ optional ownership
       ▼
Matrimonial Profile
```

A profile can therefore be:

```text
Self-created
owner_user_id = UUID

Admin-created without login
owner_user_id = NULL

Admin-created + later claimed
owner_user_id = UUID
```

---

# 5. Core Database Schema

## `profiles`

```text
profiles
───────────────────────────────────────────
id                       UUID PK
public_id                VARCHAR UNIQUE
owner_user_id            UUID NULL
created_by_admin_id      UUID NULL

profile_created_for      ENUM
gender                    ENUM
first_name                VARCHAR
last_name                 VARCHAR
date_of_birth             DATE
marital_status            ENUM
height_cm                 SMALLINT
mother_tongue             VARCHAR

religion_id               UUID
denomination_id           UUID NULL
community_id              UUID NULL
sub_community             VARCHAR NULL

current_country           VARCHAR
current_district          VARCHAR NULL
current_city              VARCHAR NULL
hometown                  VARCHAR NULL
family_origin             VARCHAR NULL

bio                       TEXT
expectations_text         TEXT

registration_step         SMALLINT
registration_completed_at TIMESTAMPTZ NULL

verification_status       ENUM
account_status            ENUM

searchable                BOOLEAN
profile_completion        SMALLINT

created_at                TIMESTAMPTZ
updated_at                TIMESTAMPTZ
```

Use human-readable public IDs:

```text
TB000001
TB000002
TB000003
```

Never expose database IDs in URLs.

---

# 6. Profile Status Model

Do not combine everything into a single `verified` flag.

Use separate concepts:

```text
registration_status
email_verification
profile_verification
account_status
```

Recommended values:

```text
Registration
draft
completed

Profile verification
draft
admin_pending
verified
rejected

Account status
active
suspended
deleted
```

Email verification should come from:

```text
auth.users.email_confirmed_at
```

Example:

```text
Email verified             YES
Profile submitted          YES
Admin approved             NO
```

Result:

```text
verification_status = admin_pending
```

---

# 7. Registration Lifecycle

Email verification should happen early so the user has a secure authenticated session before saving profile data.

```text
Create Account
      │
      ▼
Email + Password
      │
      ▼
Supabase creates user
      │
      ▼
Resend sends OTP
      │
      ▼
Enter 6-digit OTP
      │
      ▼
Email verified
Authenticated session created
      │
      ▼
Create profile
status = draft
      │
      ▼
Multi-step registration
      │
      ├── autosave
      ├── save & exit
      └── resume later
      │
      ▼
Review & Submit
      │
      ▼
verification_status = admin_pending
      │
      ▼
Admin review
      │
      ├──── Reject
      │
      └──── Approve
              │
              ▼
verification_status = verified
account_status = active
searchable = true
```

Two kinds of verification:

```text
Email verification
Supabase + Resend

Profile/member verification
Iruvar admin
```

---

# 8. Multi-Step Registration

Recommended flow:

```text
01 Account
02 Personal Details
03 Religion & Community
04 Location
05 Education & Career
06 Family
07 Lifestyle
08 Horoscope
09 About Me
10 Partner Preferences
11 Photos
12 Review
```

Each completed step updates the database:

```text
UPDATE profiles
SET registration_step = 5,
    updated_at = now()
```

When the user logs back in, redirect them to the correct step.

Buttons:

```text
Save & Exit
Previous
Continue
```

---

# 9. Education

```text
profile_education
─────────────────────────
id
profile_id
qualification_level
degree
field_of_study
institution
country
graduation_year
```

---

# 10. Employment

```text
profile_employment
─────────────────────────
id
profile_id
employment_status
occupation
job_title
industry
employer
country
city
income_range
income_visibility
```

---

# 11. Family Details

```text
profile_family
─────────────────────────
profile_id
father_status
father_occupation
mother_status
mother_occupation
brothers_count
sisters_count
married_siblings_count
family_country
family_district
family_city
family_values
family_description
```

---

# 12. Horoscope

```text
profile_horoscope
─────────────────────────
profile_id
birth_date
birth_time
birth_place
rasi
nakshatra
dosham
horoscope_object_key
```

Horoscope files are stored privately in R2.

---

# 13. Partner Preferences

```text
partner_preferences
────────────────────────────
profile_id

age_min
age_max

height_min
height_max

marital_statuses[]
religion_ids[]
community_ids[]

countries[]
districts[]

education_levels[]
occupations[]

mother_tongues[]

relocation_preference
horoscope_required

diet_preferences[]
smoking_preference
drinking_preference

updated_at
```

---

# 14. Matching Architecture

Use deterministic preference matching for Phase 1.

Example weighting:

| Criterion | Weight |
|---|---:|
| Age | 20 |
| Religion | 15 |
| Country | 15 |
| District | 10 |
| Community | 10 |
| Education | 10 |
| Marital status | 10 |
| Occupation | 5 |
| Height | 5 |
| **Total** | **100** |

Formula:

```text
matched applicable weight
───────────────────────── × 100
total applicable weight
```

Display:

```text
84% preference match
```

Do not describe this as marriage compatibility.

---

# 15. Matching Query

Create a PostgreSQL function:

```text
get_profile_matches(profile_uuid, limit, offset)
```

Conceptually:

```sql
SELECT
    candidate.id,
    calculate_match_score(...) AS match_score
FROM profiles candidate
WHERE
    candidate.account_status = 'active'
    AND candidate.verification_status = 'verified'
    AND candidate.searchable = true
    AND candidate.id <> current_profile
ORDER BY
    match_score DESC,
    candidate.updated_at DESC
LIMIT 20;
```

---

# 16. Search

Search filters:

```text
Profile ID
Age
Gender
Country
District
City
Religion
Community
Marital status
Education
Occupation
Height
Mother tongue
Recently added
```

Recommended indexes:

```sql
CREATE INDEX profiles_gender_idx ...
CREATE INDEX profiles_dob_idx ...
CREATE INDEX profiles_country_idx ...
CREATE INDEX profiles_religion_idx ...
CREATE INDEX profiles_community_idx ...
CREATE INDEX profiles_status_idx ...
```

Add composite indexes later based on actual production query patterns.

---

# 17. Interests

```text
interests
────────────────────────────────
id
sender_profile_id
receiver_profile_id

status
admin_status

created_at
receiver_notified_at
admin_notified_at

contacted_at
resolved_at
```

Add a unique constraint:

```text
(sender_profile_id, receiver_profile_id)
```

Statuses:

```text
pending
contacted
accepted
declined
closed
```

---

# 18. Interest Workflow

```text
Member A clicks Show Interest
             │
             ▼
Server validates
             │
             ├── authenticated?
             ├── admin verified?
             ├── active?
             ├── receiver active?
             └── duplicate?
             │
             ▼
Create interests row
             │
        ┌────┴────┐
        │         │
        ▼         ▼
Email Admin   Email Member B
        │         │
        └────┬────┘
             ▼
Admin Dashboard
New Interest
```

Member B receives an email instructing them to contact Iruvar support.

Contact details are not automatically exposed.

---

# 19. Favourites

```text
favourites
────────────────────────
id
owner_profile_id
target_profile_id
created_at
```

Unique constraint:

```text
(owner_profile_id, target_profile_id)
```

---

# 20. Admin-Created Profiles

Admin-created profiles may exist without an authenticated account.

```text
Admin
 ↓
Create matrimonial profile
 ↓
owner_user_id = NULL
 ↓
verification_status = verified
account_status = active
 ↓
Visible to members
```

Later, the profile can be claimed:

```text
Admin → Invite member
             │
             ▼
Create Supabase Auth account
             │
             ▼
Link auth user to existing profile
             │
             ▼
owner_user_id = auth.users.id
```

---

# 21. Administrator Roles

Use role-based access control.

```text
member
staff
admin
super_admin
```

Example permissions:

| Capability | Staff | Admin | Super Admin |
|---|---:|---:|---:|
| View profiles | ✓ | ✓ | ✓ |
| Review profiles | ✓ | ✓ | ✓ |
| Manage interests | ✓ | ✓ | ✓ |
| Suspend members | — | ✓ | ✓ |
| Delete profiles | — | ✓ | ✓ |
| Manage staff | — | — | ✓ |
| System settings | — | — | ✓ |
| Audit logs | Limited | ✓ | ✓ |

---

# 22. Admin Tables

Core admin entities:

```text
admin_users
admin_notes
verification_reviews
profile_status_history
audit_logs
```

Example:

```text
verification_reviews
─────────────────────────
id
profile_id
reviewed_by
decision
reason
review_notes
created_at
```

---

# 23. Audit Logs

```text
audit_logs
────────────────────────
id
actor_user_id
actor_role
action
entity_type
entity_id
old_values JSONB
new_values JSONB
ip_address
user_agent
created_at
```

Example actions:

```text
profile.approved
profile.rejected
profile.updated
profile.suspended
profile.reactivated
profile.deleted

interest.contacted
interest.closed

admin.created
admin.permission_changed
```

---

# 24. R2 Architecture

Use two private buckets.

```text
iruvar-media
iruvar-secure
```

### `iruvar-media`

```text
profiles/
  {profile_uuid}/
      primary/
      gallery/

success-stories/
site/
```

### `iruvar-secure`

```text
horoscopes/
  {profile_uuid}/

verification/
  {profile_uuid}/

admin/
```

The secure bucket should never expose objects publicly.

---

# 25. File Records

Store object keys instead of URLs.

```text
profile_photos
────────────────────────────
id
profile_id
object_key
mime_type
file_size
width
height
position
is_primary
visibility
moderation_status
created_at
```

Example object key:

```text
profiles/
3dcf9e21.../
gallery/
82fa7c.webp
```

---

# 26. Photo Visibility

Recommended values:

```text
all_members
interested_only
approved_interests
hidden
```

---

# 27. R2 Upload Flow

Use direct browser-to-R2 uploads with temporary authorization.

```text
Browser
   │
   │ Request upload permission
   ▼
Next.js Worker
   │
   │ validates session/profile
   ▼
Signed upload permission
   │
   ▼
Browser ───────────────► R2
                           │
                           ▼
                     object uploaded
                           │
                           ▼
Browser ── complete ──► Next.js
                           │
                           ▼
                      Supabase row
```

---

# 28. Media Limits

Recommended starting limits:

```text
Main profile photos:
JPEG / PNG / WebP

Max source size:
8 MB

Max photos:
6

Recommended processed size:
900 × 1200

Thumbnail:
300 × 400

Card:
600 × 800
```

Strip unnecessary EXIF metadata, especially geolocation data.

---

# 29. Email Architecture

Use Resend in two ways.

```text
                    Resend
                   /      \
                  /        \
                 ▼          ▼
       Supabase SMTP      Resend API
              │               │
              │               │
        Authentication     Application
           emails            emails
```

### Authentication email

```text
Supabase Auth
      │
      ▼
Resend SMTP
      │
      ▼
OTP / Password Reset
```

### Application email

```text
Next.js server
      │
      ▼
Resend API
      │
      ├── Interest notification
      ├── Admin alert
      ├── Approval
      ├── Rejection
      ├── Suspension
      ├── Welcome
      └── Support
```

---

# 30. Email Domains

Recommended:

```text
auth.iruvar.com
mail.iruvar.com
```

Examples:

```text
Iruvar <verify@auth.iruvar.com>

Iruvar <hello@mail.iruvar.com>

Iruvar Support <support@mail.iruvar.com>
```

Configure:

```text
SPF
DKIM
DMARC
```

---

# 31. Email Logs

```text
email_logs
────────────────────────
id
recipient
email_type
related_entity_id
resend_message_id
status
sent_at
delivered_at
failed_at
failure_reason
```

Webhook:

```text
/api/webhooks/resend
```

Always verify webhook signatures.

---

# 32. Supabase RLS

Members should never have unrestricted access to private data.

### `profiles`

Members may:

```text
SELECT
verified + active profiles

UPDATE
only the profile they own
```

Members must not be allowed to change:

```text
verification_status
account_status
created_by_admin_id
owner_user_id
```

These fields must only be updated through trusted server/admin operations.

---

# 33. Private User Data

Keep private contact data separate.

```text
profile_private
────────────────────────
profile_id
phone
alternate_phone
contact_email
full_address
identity_document_type
identity_document_last4
```

Only the owner and authorized admins should access this table.

---

# 34. Verification Documents

```text
verification_documents
────────────────────────
id
profile_id
document_type
object_key
status
uploaded_at
reviewed_at
reviewed_by
```

Never store document files directly in PostgreSQL.

---

# 35. Client vs Server Responsibility

### Browser

```text
UI
form state
basic validation
direct signed uploads
Supabase session client
```

### Server

```text
authorization
profile status changes
matching queries
interest creation
admin actions
email sending
signed R2 URLs
private profile data
service-role operations
audit logging
```

---

# 36. Server Actions

Recommended actions:

```text
saveRegistrationStep()

submitProfile()

showInterest()

removeInterest()

addFavourite()

removeFavourite()

updatePartnerPreferences()

approveProfile()

rejectProfile()

suspendProfile()

reactivateProfile()
```

Every action must re-check authentication and authorization.

---

# 37. Member Access Flow

```text
/member/*
     │
     ▼
authenticated?
     │
     ├── no → /login
     │
     ▼
profile complete?
     │
     ├── no → /onboarding
     │
     ▼
admin verified?
     │
     ├── no → /member/pending
     │
     ▼
account active?
     │
     ├── no → /account/suspended
     │
     ▼
allow
```

---

# 38. Admin Access

```text
/admin/*
   │
   ▼
authenticated
   │
   ▼
role >= staff
   │
   ▼
appropriate permission
   │
   ▼
allow
```

Do not rely on hidden navigation for access control.

---

# 39. Cloudflare Turnstile

Recommended locations:

```text
Account creation
Login after suspicious attempts
Forgot password
Contact form
Admin login
```

---

# 40. Rate Limiting

Protect:

```text
/auth/register
/auth/resend-otp
/auth/forgot-password

/api/uploads
/api/contact
/interests
/admin/login
```

Example limits:

```text
OTP resend:
1 / 60 sec
5 / hour

Contact:
5 / hour / IP

Interest:
reasonable member-level limit
```

Tune these based on production usage.

---

# 41. Cloudflare Bindings

R2 bindings:

```text
MEDIA_BUCKET
SECURE_BUCKET
```

Secrets:

```text
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY

RESEND_API_KEY

TURNSTILE_SECRET_KEY
NEXT_PUBLIC_TURNSTILE_SITE_KEY
```

Never expose:

```text
SUPABASE_SERVICE_ROLE_KEY
RESEND_API_KEY
TURNSTILE_SECRET_KEY
```

---

# 42. Client-Exposed Environment Values

These may be public:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
NEXT_PUBLIC_SITE_URL
NEXT_PUBLIC_TURNSTILE_SITE_KEY
```

Supabase's anon key is intended for browser use when RLS is correctly configured.

---

# 43. Admin Dashboard

Dashboard cards:

```text
Total Members
Pending Verification
New Registrations
New Interests
```

Main sections:

```text
Pending Profiles
Recent Interests
Recently Activated
Suspended Members
```

Use database aggregates rather than downloading entire tables.

---

# 44. Member Dashboard

```text
Recommended Matches
New Profiles
Received Interests
Sent Interests
Favourites
Profile Completion
```

Recommended matches come from:

```text
get_profile_matches()
```

---

# 45. Notifications

```text
notifications
────────────────────────
id
user_id
type
title
body
related_entity_id
read_at
created_at
```

Examples:

```text
interest_received
profile_approved
profile_rejected
account_suspended
```

---

# 46. Profile Deletion

Use soft deletion first.

```text
deleted_at
account_status = deleted
searchable = false
```

Permanent deletion should follow the application's retention policy.

---

# 47. Suspensions

```text
account_status = suspended
searchable = false
```

Store:

```text
suspension_reason
suspended_by
suspended_at
```

And create an audit log entry.

---

# 48. Profile Approval

Admin review page:

```text
TB001248
────────────────────────────

Personal Details
Religion
Education
Career
Family
Horoscope
Photos
Partner Preferences

Registration source:
Self

Email:
Verified

[Reject] [Request Changes] [Approve Profile]
```

On approval:

```text
verification_status = verified
account_status = active
searchable = true
verified_at = now()
verified_by = admin
```

Then trigger:

```text
audit log
notification
approval email
```

---

# 49. Taxonomy Tables

Avoid hardcoding selectable values throughout the frontend.

Use:

```text
religions
denominations
communities
education_levels
occupations
countries
districts
mother_tongues
marital_status_options
```

---

# 50. Sri Lankan Location Model

Keep current location separate from family origin.

```text
country
province
district
city/town
hometown
```

Example:

```text
Current:
Toronto, Canada

Family origin:
Jaffna, Sri Lanka

Family residence:
Colombo, Sri Lanka
```

This is important for Sri Lankan Tamil diaspora matchmaking.

---

# 51. SEO

Indexable:

```text
/
about
contact
privacy
terms
success-stories
```

Non-indexable:

```text
/member/*
/onboarding/*
/admin/*
```

Use:

```text
noindex
nofollow
```

Do not expose identifiable member profiles to public search engines.

---

# 52. Caching

Safe to cache:

```text
Marketing pages
Site configuration
Static lookup data
Public success stories
```

Do not edge-cache:

```text
Personal dashboard
Admin dashboard
Private profile responses
Interests
Private photos
Verification documents
```

---

# 53. Observability

Track:

```text
Worker errors
Failed database requests
Failed R2 uploads
Email failures
Authentication failures
Admin actions
Slow queries
```

Recommended sources:

```text
Cloudflare Workers logs
Supabase logs
Resend delivery events
```

---

# 54. Backups

Use:

```text
Supabase database backups
SQL migrations stored in Git
R2 retention/versioning strategy where appropriate
```

Avoid making production schema changes manually without migrations.

---

# 55. Environments

Use three environments:

```text
LOCAL
STAGING
PRODUCTION
```

Prefer separate Supabase projects for staging and production.

Separate R2 buckets:

```text
iruvar-staging-media
iruvar-staging-secure

iruvar-media
iruvar-secure
```

---

# 56. Deployment Pipeline

```text
Developer
   │
   ▼
GitHub Feature Branch
   │
   ▼
Pull Request
   │
   ├── TypeScript
   ├── ESLint
   ├── Tests
   └── Build
   │
   ▼
Merge Main
   │
   ├── DB migration
   │
   ▼
Cloudflare Workers deploy
   │
   ▼
Production
```

Apply database migrations through a controlled release process.

---

# 57. Security Boundaries

```text
PUBLIC
│
├── landing page
├── register
└── login

AUTHENTICATED / ONBOARDING
│
├── own draft profile
└── own uploads

VERIFIED MEMBER
│
├── member directory
├── matching
├── interests
└── favourites

ADMIN
│
├── private contact data
├── verification
├── suspensions
├── interest management
└── audit access
```

---

# 58. Final Production Architecture

```text
                            ┌───────────────────┐
                            │   User Browser    │
                            └─────────┬─────────┘
                                      │
                             HTTPS / Cloudflare
                                      │
                  ┌───────────────────▼────────────────────┐
                  │                                       │
                  │        Cloudflare Edge                │
                  │                                       │
                  │  DNS                                  │
                  │  SSL                                  │
                  │  WAF                                  │
                  │  Turnstile                            │
                  │  Rate Limiting                        │
                  │                                       │
                  └───────────────────┬────────────────────┘
                                      │
                            ┌─────────▼──────────┐
                            │ Cloudflare Worker │
                            │                   │
                            │ Next.js + vinext  │
                            └─────────┬──────────┘
                                      │
                 ┌────────────────────┼────────────────────┐
                 │                    │                    │
                 ▼                    ▼                    ▼
       ┌─────────────────┐  ┌────────────────┐   ┌─────────────────┐
       │ Supabase Auth   │  │ Supabase DB    │   │ Cloudflare R2   │
       │                 │  │                │   │                 │
       │ Sessions        │  │ Profiles       │   │ Photos          │
       │ Passwords       │  │ Preferences    │   │ Horoscopes      │
       │ OTP generation  │  │ Interests      │   │ Verification    │
       │ Email verify    │  │ Notifications  │   │ Documents       │
       └────────┬────────┘  │ Admin records  │   └─────────────────┘
                │           │ Audit logs     │
                │           └────────────────┘
                │
                ▼
       ┌─────────────────┐
       │ Resend SMTP     │
       │                 │
       │ Auth OTP        │
       │ Password Reset  │
       └─────────────────┘


        Next.js Worker
               │
               │ transactional emails
               ▼
       ┌─────────────────┐
       │ Resend API      │
       │                 │
       │ Interests       │
       │ Approval        │
       │ Suspension      │
       │ Admin alerts    │
       └─────────────────┘
```

---

# 59. Separation of Responsibilities

```text
SUPABASE AUTH
Who is this person?

SUPABASE POSTGRES
What can they do, and what matrimonial data exists?

CLOUDFLARE R2
Where are their files?

NEXT.JS / WORKERS
What business rules apply?

RESEND
How do we communicate with them?

CLOUDFLARE
How is the application delivered and protected?
```

---

# 60. Recommended Build Order

```text
1. Database schema + RLS
2. Authentication
3. Registration + autosave
4. R2 uploads
5. Admin verification
6. Member directory + search
7. Matching
8. Interests
9. Email notifications
10. Admin analytics
11. Public marketing site
```

The most important next technical deliverable is the **Supabase PostgreSQL schema with enums, tables, indexes, foreign keys, triggers, database functions, and RLS policies**. Once that contract is stable, the rest of the Next.js application can be built against it cleanly.

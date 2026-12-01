# Iruvar Deployment Guide

## Overview
This document outlines the architecture, setup steps, and CI/CD procedures for deploying the Iruvar platform to Cloudflare Workers and Supabase.

## Architecture
- **Framework**: Next.js 14+ via `vinext` for Edge runtime execution.
- **Compute**: Cloudflare Workers.
- **Database / Auth**: Supabase PostgreSQL + GoTrue.
- **Storage**: Cloudflare R2 (S3 compatible API).
- **Transactional Email**: Resend API.
- **Security**: Cloudflare Turnstile, Cloudflare WAF, Supabase RLS.

## Pre-Flight Checklist

### 1. Supabase Setup
- [ ] Create separate Staging and Production projects in the Supabase Dashboard.
- [ ] Deploy Migrations:
  ```bash
  npx supabase link --project-ref <PROJECT_ID>
  npx supabase db push
  ```
- [ ] Configure Auth Settings: Turn off "Enable Email Confirmations" if you are using manual OTP sending via Resend, OR configure the Supabase custom SMTP to point to Resend.

### 2. Resend Setup
- [ ] Verify the production domain in the Resend Dashboard to remove sending limits.
- [ ] Verify the staging subdomain (`staging.iruvar.com`).
- [ ] Generate API Keys for Staging and Production.

### 3. Cloudflare R2 Setup
- [ ] Create Buckets:
  - `iruvar-staging-media` (Public Access Enabled for avatars)
  - `iruvar-staging-secure` (Private)
  - `iruvar-media` (Public Access Enabled)
  - `iruvar-secure` (Private)
- [ ] Configure CORS for all buckets allowing `PUT`, `GET`, `OPTIONS` from your domains.

### 4. Cloudflare Turnstile Setup
- [ ] Create Turnstile Sites for Staging and Production.
- [ ] Collect the Site Key (Public) and Secret Key.

### 5. Environment Secrets (Cloudflare Workers)
Run the following for **both** environments (`wrangler secret put <KEY> --env staging` and production):
- [ ] `SUPABASE_SERVICE_ROLE_KEY`
- [ ] `RESEND_API_KEY`
- [ ] `TURNSTILE_SECRET_KEY`
- [ ] `R2_ACCESS_KEY_ID`
- [ ] `R2_SECRET_ACCESS_KEY`

---

## Deployments

### Staging Deployment
Staging is deployed against the `staging` environment defined in `wrangler.toml`.
```bash
npm run build
npx vinext build
npx wrangler deploy --env staging
```

### Production Deployment
```bash
npm run build
npx vinext build
npx wrangler deploy
```

### Rollback Procedure
If a production deployment introduces critical regressions:
1. Revert the commit in Git.
2. The CI pipeline will rebuild the previous state.
3. Manually re-trigger the deployment action or run `npx wrangler rollback`.
4. If database migrations were involved, restore the database state via Supabase Dashboard PITR (Point-In-Time Recovery).

## Post-Deployment Checks
1. Register a test account.
2. Verify OTP delivery to email.
3. Upload an avatar (tests public R2).
4. Upload an ID document (tests secure R2).
5. Attempt login with an incorrect password to ensure Turnstile isn't overly aggressive.

# Iruvar Testing Strategy

## Overview
Iruvar uses `Vitest` and `React Testing Library` for unit and integration testing of pure functions, components, and schema validations.
The test runner is configured to easily integrate into CI pipelines (`npm run test`).

## Environment Constraints
Because Iruvar relies heavily on **Supabase Server Actions**, **RLS**, and **PostgreSQL RPCs**, many of the critical pathways cannot be easily tested in a mocked environment without a dedicated staging database.

### External Dependencies Preventing Full Local E2E:
1. **Supabase Local Development**: To properly test RLS and RPC matching algorithms, a full local Supabase instance must be spun up using Docker via `supabase start`. 
2. **Transactional Email (Resend)**: Testing interest workflows locally requires mocking the Resend API or using a test domain.
3. **Turnstile**: Turnstile validation currently requires internet connectivity to Cloudflare's servers.

### Pragmatic Approach
We have implemented global mocks in `__tests__/setup.ts` to simulate Supabase and Turnstile responses. This allows us to unit test Next.js Server Actions and route handlers for edge cases (e.g., malformed data) without requiring the Dockerized database to be running. For full end-to-end testing, tests should be run in a staging environment connected to a real Supabase Staging project.

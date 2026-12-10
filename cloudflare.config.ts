import { bindings, defineConfig, defineWorker } from "cf/config";
import { config } from "dotenv";

config({ path: ".env.local" });

export default defineConfig({
  worker: defineWorker({
    name: "iruvar-production",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2024-09-28",
    compatibilityFlags: ["nodejs_compat", "nodejs_compat_populate_process_env"],
    assets: { notFoundHandling: "none" },
    env: {
      ASSETS: bindings.assets(),
      IRUVAR_MEDIA: bindings.r2({ name: "iruvar-media" }),
      IRUVAR_SECURE: bindings.r2({ name: "iruvar-secure" }),
      NEXT_PUBLIC_SITE_URL: bindings.text(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
      NEXT_PUBLIC_SUPABASE_URL: bindings.text(process.env.NEXT_PUBLIC_SUPABASE_URL || ""),
      NEXT_PUBLIC_SUPABASE_ANON_KEY: bindings.text(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""),
      // Set service-role, email, and R2 credentials as Iruvar Worker secrets.
      MEDIA_BUCKET: bindings.text(process.env.MEDIA_BUCKET || "iruvar-media"),
      SECURE_BUCKET: bindings.text(process.env.SECURE_BUCKET || "iruvar-secure"),
      R2_ACCOUNT_ID: bindings.text(process.env.R2_ACCOUNT_ID || ""),
      ...(process.env.STRIPE_BILLING_MODE && {
        STRIPE_BILLING_MODE: bindings.text(process.env.STRIPE_BILLING_MODE),
      }),
      ...(process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID && {
        STRIPE_PREMIUM_MONTHLY_PRICE_ID: bindings.text(process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID),
      }),
      ...(process.env.STRIPE_PREMIUM_ANNUAL_PRICE_ID && {
        STRIPE_PREMIUM_ANNUAL_PRICE_ID: bindings.text(process.env.STRIPE_PREMIUM_ANNUAL_PRICE_ID),
      }),
      ...(process.env.STRIPE_PREMIUM_PRICE_ID && {
        STRIPE_PREMIUM_PRICE_ID: bindings.text(process.env.STRIPE_PREMIUM_PRICE_ID),
      }),
    },
  }),
});

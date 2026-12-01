import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { config } from "dotenv";

// Load .env.local so private server-side env vars are available
// to Vite's define at build time — these are NOT NEXT_PUBLIC_ so
// vinext won't inject them automatically.
config({ path: ".env.local" });

const privateEnvDefines: Record<string, string> = {};
const PRIVATE_VARS = [
  "SUPABASE_SERVICE_ROLE_KEY",
  "RESEND_API_KEY",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_ACCOUNT_ID",
  "MEDIA_BUCKET",
  "SECURE_BUCKET",
];
for (const key of PRIVATE_VARS) {
  if (process.env[key]) {
    privateEnvDefines[`process.env.${key}`] = JSON.stringify(process.env[key]);
  }
}

export default defineConfig({
  define: privateEnvDefines,
  plugins: [
    vinext(),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});

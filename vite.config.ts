import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { config } from "dotenv";
import { fileURLToPath } from "node:url";

// Public values are built by vinext; private credentials stay in Worker secrets.
config({ path: ".env.local" });

export default defineConfig({
  resolve: {
    alias: {
      // On Workers, read storage through the R2 bindings instead of S3 keys.
      "@/lib/r2/runtime": fileURLToPath(new URL("./lib/r2/runtime.worker.ts", import.meta.url)),
    },
  },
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

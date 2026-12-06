import { bindings, defineConfig, defineWorker, triggers } from "cf/config"

export default defineConfig({
  worker: defineWorker({
    name: "iruvar-email-scheduler",
    entrypoint: "./notifications-scheduler.ts",
    compatibilityDate: "2024-09-28",
    env: {
      SITE_URL: bindings.text("https://iruvar.lk"),
      CRON_SECRET: bindings.secret(),
    },
    triggers: [triggers.scheduled({ schedule: "*/5 * * * *" })],
  }),
})

interface NotificationEnvironment { SITE_URL: string; CRON_SECRET: string }
const scheduler = {
  async scheduled(_event: unknown, env: NotificationEnvironment) {
    if (!env.SITE_URL?.startsWith("https://") || !env.CRON_SECRET) throw new Error("Notification scheduler is not configured")
    const response = await fetch(`${env.SITE_URL.replace(/\/$/, "")}/api/cron/notifications`, {
      method: "POST", headers: { Authorization: `Bearer ${env.CRON_SECRET}` }, signal: AbortSignal.timeout(55000),
    })
    if (!response.ok) throw new Error(`Notification processing returned ${response.status}`)
  },
}

export default scheduler

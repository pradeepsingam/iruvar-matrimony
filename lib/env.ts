/**
 * Runtime env accessor for Cloudflare Workers (vinext).
 *
 * In development (Node.js), env vars come from process.env via .env.local.
 * In production (Cloudflare Workers), vars come from the Worker `env` binding
 * object which vinext exposes on `globalThis.__cloudflare_env__`.
 *
 * This helper reads from both so server actions work in both environments.
 */

type CloudflareEnv = Record<string, string | undefined>

function getCloudflareEnv(): CloudflareEnv {
  // vinext / @cloudflare/vite-plugin stores the per-request CF env on globalThis
  // under the key injected by the worker entry. Try a few known locations.
  const g = globalThis as Record<string, unknown>
  if (g.__cloudflare_env__ && typeof g.__cloudflare_env__ === 'object') {
    return g.__cloudflare_env__ as CloudflareEnv
  }
  if (g.__env__ && typeof g.__env__ === 'object') {
    return g.__env__ as CloudflareEnv
  }
  return {}
}

export function getEnv(key: string): string {
  // First try process.env (works in dev and for NEXT_PUBLIC_ vars baked at build)
  const fromProcess = (typeof process !== 'undefined' && process.env?.[key]) || undefined
  if (fromProcess) return fromProcess

  // Then try the CF runtime env binding object
  const cfEnv = getCloudflareEnv()
  const fromCf = cfEnv[key]
  if (fromCf) return fromCf

  return ''
}

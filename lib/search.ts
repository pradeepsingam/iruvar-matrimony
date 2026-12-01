/**
 * Builds a PostgREST `or` filter that searches several columns with ilike.
 * Strips characters that break PostgREST's filter syntax (commas, brackets, quotes, wildcards).
 */
export function ilikeAny(columns: string[], term: string) {
  const safe = term.replace(/[,()"'\\%*]/g, " ").trim().replace(/\s+/g, " ")
  if (!safe) return null
  return columns.map((c) => `${c}.ilike.%${safe}%`).join(",")
}

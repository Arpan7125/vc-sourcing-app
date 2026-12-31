const WINDOW_MS = 60_000
const hits = new Map<string, number[]>()

/** Per server instance, so it slows abuse down rather than stopping it completely. */
export function allowRequest(request: Request, limit: number, now = Date.now()) {
  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown"
  const key = `${new URL(request.url).pathname} ${visitor}`
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS)
  if (recent.length >= limit) return false
  if (hits.size > 5000) {
    for (const [other, times] of hits) if (now - times[times.length - 1] >= WINDOW_MS) hits.delete(other)
  }
  hits.set(key, [...recent, now])
  return true
}

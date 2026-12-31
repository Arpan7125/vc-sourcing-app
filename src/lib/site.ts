import { lookup } from "node:dns/promises"
import { BlockList, isIP } from "node:net"
import { Parser } from "htmlparser2"

const MAX_BYTES = 800_000
const MAX_DEPTH = 800
const MAX_REDIRECTS = 4
const TIMEOUT_MS = 8000

const blocked = new BlockList()
for (const [net, prefix] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
  ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) blocked.addSubnet(net, prefix, "ipv4")

/** Only 2000::/3 is public IPv6. 6to4 and NAT64 addresses can carry a private IPv4 one. */
export function isPublicAddress(address: string) {
  const version = isIP(address)
  if (version === 4) return !blocked.check(address, "ipv4")
  if (version === 6) return /^[23]/.test(address) && !/^2002:/i.test(address) && !/^2001:0{0,4}:/i.test(address)
  return false
}

export class SiteError extends Error {}

type Resolve = (host: string) => Promise<string[]>
const resolveHost: Resolve = async (host) => (await lookup(host, { all: true })).map((a) => a.address)

const stopWith = (signal: AbortSignal) =>
  new Promise<never>((_, reject) => signal.addEventListener("abort", () => reject(signal.reason), { once: true }))

/**
 * A redirect can point anywhere, so every hop is checked, not only the first. fetch looks the name up again,
 * so a listed company could still answer differently the second time. That is accepted for this demo.
 */
async function checkUrl(url: URL, resolve: Resolve, signal: AbortSignal) {
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new SiteError("The address is not a web page")
  if (url.port) throw new SiteError("The address uses an unusual port")
  const host = url.hostname.replace(/^\[|\]$/g, "")
  const addresses = isIP(host) ? [host] : await Promise.race([resolve(host).catch(() => []), stopWith(signal)])
  if (addresses.length === 0) throw new SiteError("The website could not be found")
  if (!addresses.every(isPublicAddress)) throw new SiteError("The address is not a public website")
}

async function readLimited(res: Response) {
  if (!res.body) return ""
  const chunks: Uint8Array[] = []
  let size = 0
  for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
    chunks.push(chunk)
    size += chunk.length
    if (size >= MAX_BYTES) break
  }
  const charset = res.headers.get("content-type")?.match(/charset="?([\w-]+)/i)?.[1] ?? "utf-8"
  let decoder = new TextDecoder()
  try {
    decoder = new TextDecoder(charset)
  } catch {
    // An unknown charset is read as UTF-8.
  }
  return decoder.decode(Buffer.concat(chunks).subarray(0, MAX_BYTES))
}

export interface SiteFacts {
  url: string
  title: string
  description: string
  /** Visible text of the page, for checking quotes. */
  text: string
  links: { label: string; url: string }[]
}

const LINKS = [
  /^(careers?|jobs|join us|we.?re hiring|open roles)\b/i,
  /^(customers|case studies|customer stories)$/i,
  /^pricing$/i,
  /^(blog|news|press|changelog)$/i,
  /^(docs|documentation|api reference)$/i,
]

const tidy = (text: string) => text.replace(/\s+/g, " ").trim()

const NOT_SHOWN = new Set(["head", "script", "style", "noscript", "svg", "template", "iframe"])
const HIDDEN_STYLE = /display\s*:\s*none|visibility\s*:\s*hidden/i

/**
 * Reads the page as a stream of tags, without building a tree. A hostile page can make building a tree take
 * minutes, and a time limit cannot stop work that has already started.
 */
export function extractFacts(html: string, url: string): SiteFacts {
  const meta: Record<string, string> = {}
  const anchors: { label: string; href: string }[] = []
  let title: string | null = null
  let inTitle = false
  let anchor: (typeof anchors)[number] | null = null
  let text = ""
  let depth = 0
  /** Depth of the outermost element being skipped, or 0. */
  let skipFrom = 0

  const parser = new Parser({
    onopentag(name, attributes) {
      if (++depth > MAX_DEPTH) throw new SiteError("The page could not be read")
      if (name === "meta") {
        const key = (attributes.name ?? attributes.property ?? "").toLowerCase()
        if (key && !Object.hasOwn(meta, key)) meta[key] = tidy(attributes.content ?? "")
      }
      if (name === "title" && title === null) {
        title = ""
        inTitle = true
      }
      if (!skipFrom && (NOT_SHOWN.has(name) || "hidden" in attributes || HIDDEN_STYLE.test(attributes.style ?? ""))) skipFrom = depth
      if (name === "a" && attributes.href && !skipFrom) {
        anchor = { label: "", href: attributes.href }
        anchors.push(anchor)
      }
    },
    ontext(data) {
      if (inTitle) title += data
      if (skipFrom) return
      text += data
      if (anchor) anchor.label += data
    },
    onclosetag(name) {
      if (name === "title") inTitle = false
      if (name === "a") anchor = null
      // Without a separator, text from neighbouring elements runs together.
      if (!skipFrom) {
        text += " "
        if (anchor) anchor.label += " "
      }
      if (depth === skipFrom) skipFrom = 0
      depth--
    },
  })
  parser.end(html)

  const candidates = anchors
    .map(({ label, href }) => ({ label: tidy(label), href }))
    .filter(({ label, href }) => label.length < 40 && !href.startsWith("#") && URL.canParse(href, url))
    .map(({ label, href }) => ({ label, url: new URL(href, url) }))
    .filter((link) => /^https?:$/.test(link.url.protocol) && !link.url.pathname.startsWith("/cdn-cgi/"))
  const links: SiteFacts["links"] = []
  for (const pattern of LINKS) {
    const link = candidates.find((a) => pattern.test(a.label))
    if (link) links.push({ label: link.label, url: link.url.href })
  }

  return {
    url,
    title: tidy(title ?? "") || meta["og:title"] || "",
    description: meta.description || meta["og:description"] || "",
    text: tidy(text).slice(0, 12_000),
    links,
  }
}

export async function readSite(start: string, fetcher: typeof fetch = fetch, resolve: Resolve = resolveHost): Promise<SiteFacts> {
  const signal = AbortSignal.timeout(TIMEOUT_MS)
  let url = new URL(start)
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      await checkUrl(url, resolve, signal)
      const res = await fetcher(url, {
        signal,
        redirect: "manual",
        headers: { "User-Agent": "VCSourceBot/1.0 (company research demo)", Accept: "text/html" },
      })
      const location = res.headers.get("location")
      if (res.status >= 300 && res.status < 400 && location) {
        await res.body?.cancel()
        if (!URL.canParse(location, url)) throw new SiteError("The website sent a broken redirect")
        url = new URL(location, url)
        continue
      }
      if (!res.ok) throw new SiteError(`The website answered with error ${res.status}`)
      if (!/text\/html|xhtml/i.test(res.headers.get("content-type") ?? "")) throw new SiteError("The address is not a web page")
      return extractFacts(await readLimited(res), url.href)
    }
  } catch (error) {
    if (error instanceof SiteError) throw error
    throw new SiteError(signal.aborted ? "The website took too long to answer" : "The website could not be reached")
  }
  throw new SiteError("The website redirected too many times")
}

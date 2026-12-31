import { describe, expect, it, vi } from "vitest"
import { extractFacts, isPublicAddress, readSite, SiteError } from "@/lib/site"

const html = (body: string, init: ResponseInit = {}) =>
  new Response(body, { headers: { "content-type": "text/html; charset=utf-8" }, ...init })
const redirect = (location: string) => new Response(null, { status: 302, headers: { location } })
const publicHost = async () => ["93.184.215.14"]

describe("isPublicAddress", () => {
  it.each(["127.0.0.1", "10.1.2.3", "172.20.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "224.0.0.1",
    "::1", "::", "fe80::1", "fd00::1", "::ffff:127.0.0.1", "64:ff9b::7f00:1", "2002:7f00:1::", "2001:0:1::1", "198.18.0.1", "not-an-ip"])(
    "blocks %s", (address) => expect(isPublicAddress(address)).toBe(false))
  it.each(["93.184.215.14", "172.32.0.1", "2606:4700::1111"])("allows %s", (address) =>
    expect(isPublicAddress(address)).toBe(true))
})

describe("readSite", () => {
  it("follows a redirect and reports the final address", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(redirect("/home")).mockResolvedValueOnce(html("<title>Acme</title>"))
    const site = await readSite("https://acme.test", fetcher, publicHost)
    expect(site).toMatchObject({ title: "Acme", url: "https://acme.test/home" })
  })
  it.each(["http://169.254.169.254/latest/meta-data", "http://localhost/", "http://[::1]/", "file:///etc/passwd", "https://acme.test:8080/"])(
    "does not follow a redirect to %s", async (target) => {
      const fetcher = vi.fn().mockResolvedValue(redirect(target))
      const resolve = async (host: string) => (host === "acme.test" ? ["93.184.215.14"] : ["127.0.0.1"])
      await expect(readSite("https://acme.test", fetcher, resolve)).rejects.toThrow()
      expect(fetcher).toHaveBeenCalledTimes(1)
    })
  it("refuses a name that also points inside the network", async () => {
    const fetcher = vi.fn()
    await expect(readSite("https://acme.test", fetcher, async () => ["93.184.215.14", "10.0.0.1"])).rejects.toThrow("not a public")
    expect(fetcher).not.toHaveBeenCalled()
  })
  it("stops after too many redirects", async () => {
    await expect(readSite("https://acme.test", vi.fn(async () => redirect("/again")), publicHost)).rejects.toThrow("too many times")
  })
  it("explains errors plainly", async () => {
    await expect(readSite("https://acme.test", vi.fn(async () => html("", { status: 503 })), publicHost)).rejects.toThrow("error 503")
    await expect(readSite("https://acme.test", vi.fn().mockRejectedValue(new TypeError("fetch failed")), publicHost)).rejects.toThrow("could not be reached")
    await expect(readSite("https://acme.test", vi.fn(async () => new Response("{}", { headers: { "content-type": "application/json" } })), publicHost)).rejects.toThrow("not a web page")
  })
  it("stops downloading a page that never ends", async () => {
    let sent = 0
    const body = new ReadableStream({ pull: (c) => { sent += 100_000; c.enqueue(new Uint8Array(100_000).fill(32)) } })
    await readSite("https://acme.test", vi.fn(async () => new Response(body, { headers: { "content-type": "text/html" } })), publicHost)
    expect(sent).toBeLessThan(1_500_000)
  })
  it("gives up when the name lookup never answers", async () => {
    vi.spyOn(AbortSignal, "timeout").mockImplementation(() => { const c = new AbortController(); setTimeout(() => c.abort(new Error("timeout")), 20); return c.signal })
    await expect(readSite("https://acme.test", vi.fn(), () => new Promise(() => {}))).rejects.toThrow("too long")
    expect(AbortSignal.timeout).toHaveBeenCalledWith(8000)
  })
  it("reads other character sets", async () => {
    const page = new Response(new Uint8Array([60, 112, 62, 67, 97, 102, 233]), { headers: { "content-type": "text/html; charset=iso-8859-1" } })
    expect((await readSite("https://acme.test", vi.fn(async () => page), publicHost)).text).toBe("Café")
  })
  it("reads only the start of a huge page", async () => {
    const site = await readSite("https://acme.test", vi.fn(async () => html(`<title>Big</title>${"word ".repeat(1_000_000)}`)), publicHost)
    expect(site.title).toBe("Big")
    expect(site.text.length).toBeLessThanOrEqual(12_000)
  })
})

describe("extractFacts", () => {
  const page = `<head><title> Acme
    Robots </title><meta name="description" content="Robots for farms"></head>
    <body><script>secret()</script><div>One</div><div>Two</div>
    <a href="/careers">Careers</a><a href="javascript:alert(1)">Pricing</a><a href="https://docs.acme.test">Docs</a></body>`
  it("takes the title, description, text and useful links", () => {
    expect(extractFacts(page, "https://acme.test/")).toEqual({
      url: "https://acme.test/", title: "Acme Robots", description: "Robots for farms", text: "One Two Careers Pricing Docs",
      links: [{ label: "Careers", url: "https://acme.test/careers" }, { label: "Docs", url: "https://docs.acme.test/" }],
    })
  })
  it("skips links that go nowhere or only mention the word", () => {
    const html = '<a href="#x">Pricing</a><a href="/cdn-cgi/l/email">Blog</a><a href="/post">Post jobs</a><a href="/pr">Press release generator</a>'
    expect(extractFacts(html, "https://acme.test/").links).toEqual([])
  })
  it("leaves out hidden text", () => {
    expect(extractFacts('<p>Seen</p><p hidden>A</p><p style="display: none">B</p>', "https://acme.test/").text).toBe("Seen")
  })
  it.each([
    ["deep nesting", "<div>"], ["stray closing tags", "<div></b>"], ["broken tables", "<table></b><td>"], ["nested svg", "<svg><use>"],
    ["many links", '<a href="/x">Pricing'], ["open comments", "<!--"], ["open tags", "<a "], ["entities", "&amp;"],
  ])("stays fast on a hostile page: %s", (_, piece) => {
    const start = performance.now()
    try {
      extractFacts(piece.repeat(800_000 / piece.length), "https://acme.test/")
    } catch (error) {
      expect(error).toBeInstanceOf(SiteError)
    }
    expect(performance.now() - start).toBeLessThan(2000)
  })
  it("stays fast on one tag with very many attributes", () => {
    const start = performance.now()
    extractFacts(`<div ${Array.from({ length: 90_000 }, (_, i) => `a${i}`).join(" ")}>`, "https://acme.test/")
    expect(performance.now() - start).toBeLessThan(2000)
  })
  it("invents nothing for an empty page", () => {
    expect(extractFacts("", "https://acme.test/")).toMatchObject({ title: "", description: "", text: "", links: [] })
  })
})

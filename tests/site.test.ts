import { describe, expect, it, vi } from "vitest"
import { extractFacts, isPublicAddress, readSite } from "@/lib/site"

const html = (body: string, init: ResponseInit = {}) =>
  new Response(body, { headers: { "content-type": "text/html; charset=utf-8" }, ...init })
const redirect = (location: string) => new Response(null, { status: 302, headers: { location } })
const publicHost = async () => ["93.184.215.14"]

describe("isPublicAddress", () => {
  it.each(["127.0.0.1", "10.1.2.3", "172.20.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "224.0.0.1",
    "::1", "::", "fe80::1", "fd00::1", "::ffff:127.0.0.1", "64:ff9b::7f00:1", "2002:7f00:1::", "not-an-ip"])(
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
      links: [{ label: "Careers", url: "https://acme.test/careers" }, { label: "Documentation", url: "https://docs.acme.test/" }],
    })
  })
  it("invents nothing for an empty page", () => {
    expect(extractFacts("", "https://acme.test/")).toMatchObject({ title: "", description: "", text: "", links: [] })
  })
})

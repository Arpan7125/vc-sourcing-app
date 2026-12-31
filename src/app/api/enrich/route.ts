import { NextResponse } from "next/server"
import { findCompany } from "@/lib/directory"
import { hasGemini, summariseSite, type Signal } from "@/lib/gemini"
import { allowRequest } from "@/lib/rate-limit"
import { readSite, SiteError, type SiteFacts } from "@/lib/site"

export interface Enrichment {
  title: string
  description: string
  links: SiteFacts["links"]
  source: string
  readAt: string
  ai: { summary: string; signals: Signal[] } | null
}

export const maxDuration = 30

// Takes a company id, never an address, so nobody can point the server at a site of their choice.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const company = typeof body?.id === "string" ? findCompany(body.id) : undefined
  if (!company) return NextResponse.json({ error: "Unknown company" }, { status: 404 })
  if (!allowRequest(request, 10)) {
    return NextResponse.json({ error: "Too many lookups. Try again in a minute." }, { status: 429 })
  }

  try {
    const site = await readSite(company.url)
    let ai: Enrichment["ai"] = null
    if (hasGemini() && site.text.length > 100) {
      ai = await summariseSite(company.name, site).catch((error) => {
        console.error("Gemini summary failed:", error instanceof Error ? error.message : error)
        return null
      })
    }
    const result: Enrichment = {
      title: site.title,
      description: site.description,
      links: site.links,
      source: site.url,
      readAt: new Date().toISOString(),
      ai,
    }
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof SiteError) return NextResponse.json({ error: error.message }, { status: 502 })
    console.error("Lookup failed:", error)
    return NextResponse.json({ error: "The lookup failed" }, { status: 500 })
  }
}

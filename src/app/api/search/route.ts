import { NextResponse } from "next/server"
import { companies } from "@/lib/directory"
import { askForFilters, hasGemini } from "@/lib/gemini"
import { allowRequest } from "@/lib/rate-limit"
import { parseQuery } from "@/lib/search"

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const query = typeof body?.query === "string" ? body.query.trim().slice(0, 200) : ""
  if (!query) return NextResponse.json({ error: "Type what you are looking for" }, { status: 400 })

  if (hasGemini() && allowRequest(request, 15)) {
    try {
      return NextResponse.json({ filters: await askForFilters(query), readBy: "gemini" })
    } catch (error) {
      console.error("Gemini search failed:", error instanceof Error ? error.message : error)
    }
  }
  return NextResponse.json({ filters: parseQuery(query, companies), readBy: "rules" })
}

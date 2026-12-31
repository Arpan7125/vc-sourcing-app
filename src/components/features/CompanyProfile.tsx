"use client"

import { useState } from "react"
import { Bookmark, ExternalLink, FileSearch } from "lucide-react"
import type { Enrichment } from "@/app/api/enrich/route"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Company } from "@/lib/companies"
import { useHydrated, useStore } from "@/lib/store"
import { cn } from "@/lib/utils"

const LINK = "text-blue-700 underline underline-offset-2 break-words"

export function CompanyProfile({ company, updated }: { company: Company; updated: string }) {
  const hydrated = useHydrated()
  const { lists, addToList, savedCompanies, toggleSaved } = useStore()
  const isSaved = hydrated && savedCompanies.some((c) => c.id === company.id)
  const listNames = hydrated ? Object.keys(lists) : []
  const [addedTo, setAddedTo] = useState("")

  const [site, setSite] = useState<Enrichment | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const readWebsite = async () => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: company.id }),
      })
      const answer = await res.json()
      if (res.ok) setSite(answer)
      else setError(answer.error)
    } catch {
      setError("The lookup failed. Check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  const facts: [string, React.ReactNode][] = [
    ["Industry", company.industry],
    ["Batch", company.batch],
    ["Location", company.location || "Not given"],
    ["Team size", company.teamSize ?? "Not given"],
    ["Hiring", company.hiring ? "Yes" : "Not listed"],
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">{company.name}</h1>
          <p className="mt-1 max-w-xl text-lg text-slate-600">{company.description}</p>
          <a href={company.url} target="_blank" rel="noreferrer" className={`${LINK} mt-2 inline-flex items-center gap-1 text-sm`}>
            {new URL(company.url).hostname}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {listNames.length > 0 && (
            <form
              className="flex max-w-full gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                const name = String(new FormData(e.currentTarget).get("list"))
                addToList(name, company)
                setAddedTo(name)
              }}
            >
              <select
                name="list"
                aria-label="List"
                className="h-10 min-w-0 max-w-44 rounded-md border border-slate-300 bg-white px-3 text-sm"
              >
                {listNames.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
              <Button type="submit" variant="outline">
                Add to list
              </Button>
            </form>
          )}
          <Button variant="outline" aria-pressed={isSaved} onClick={() => toggleSaved(company)}>
            <Bookmark className={cn("mr-2 h-4 w-4", isSaved && "fill-current")} aria-hidden="true" />
            {isSaved ? "Saved" : "Save"}
          </Button>
          <Button onClick={readWebsite} disabled={loading} className="bg-blue-600 hover:bg-blue-700">
            <FileSearch className="mr-2 h-4 w-4" aria-hidden="true" />
            {loading ? "Reading" : "Read their website"}
          </Button>
        </div>
      </div>

      <div role="status" className="space-y-2">
        {site && <p className="sr-only">Their website was read. The result is below.</p>}
        {addedTo && <p className="break-words text-sm text-slate-700">Added to “{addedTo}”.</p>}
        {error && <p className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">{error}</p>}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          {site && <SiteCard site={site} listedUrl={company.url} />}
          <Card>
            <CardHeader>
              <CardTitle>
                <label htmlFor="notes">My notes</label>
              </CardTitle>
            </CardHeader>
            <CardContent>{hydrated && <Notes companyId={company.id} />}</CardContent>
          </Card>
        </div>

        <Card className="self-start">
          <CardHeader>
            <CardTitle>From Y Combinator</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <dl className="divide-y divide-slate-200">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-600">{label}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-1.5">
              {company.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
            <p className="text-slate-600">
              As of {updated}.{" "}
              <a href={company.ycUrl} target="_blank" rel="noreferrer" className={LINK}>
                See the current page
              </a>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function Notes({ companyId }: { companyId: string }) {
  const note = useStore((state) => state.notes[companyId] ?? "")
  const saveNote = useStore((state) => state.saveNote)
  return (
    <textarea
      id="notes"
      className="min-h-[110px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-500"
      placeholder="Saved in this browser only"
      value={note}
      onChange={(e) => saveNote(companyId, e.target.value)}
    />
  )
}

const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, "")
const siteName = (url: string) => hostOf(url).split(".").slice(-2).join(".")

function SiteCard({ site, listedUrl }: { site: Enrichment; listedUrl: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>From their website</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 text-sm leading-relaxed">
        {siteName(site.source) !== siteName(listedUrl) && (
          <p className="rounded-xl border border-amber-400 bg-amber-50 p-3 text-amber-950">
            {hostOf(listedUrl)} now sends visitors to {hostOf(site.source)}, which may be a different company.
          </p>
        )}
        <section>
          <h3 className="font-semibold">How they describe themselves</h3>
          <p className="mt-1">{site.description || site.title || "The page gives no description."}</p>
        </section>
        {site.ai && (
          <section>
            <h3 className="font-semibold">Summary by Gemini</h3>
            <p className="mt-1">{site.ai.summary}</p>
            <p className="mt-1 text-slate-600">Written by AI from their page. It can be wrong.</p>
          </section>
        )}
        {site.ai && site.ai.signals.length > 0 && (
          <section>
            <h3 className="font-semibold">Worth noting, in their words</h3>
            <ul className="mt-2 space-y-3">
              {site.ai.signals.map((signal) => (
                <li key={signal.quote}>
                  <strong>{signal.type}:</strong> <q>{signal.quote}</q>
                </li>
              ))}
            </ul>
          </section>
        )}
        {site.links.length > 0 && (
          <section>
            <h3 className="font-semibold">Useful pages</h3>
            <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
              {site.links.map((link) => (
                <li key={link.url}>
                  <a href={link.url} target="_blank" rel="noreferrer" className={LINK}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
        <p className="text-slate-600">
          Read from{" "}
          <a href={site.source} target="_blank" rel="noreferrer" className={LINK}>
            {new URL(site.source).hostname}
          </a>{" "}
          at {new Date(site.readAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.
        </p>
      </CardContent>
    </Card>
  )
}

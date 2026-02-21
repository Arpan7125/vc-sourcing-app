
"use client"

import { useState, useEffect } from "react"
import { Company } from "@/lib/mock-data"
import { useStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ExternalLink, Bookmark, Share2, Globe, Calendar, MapPin, Users, DollarSign, Wand2 } from "lucide-react"

interface CompanyProfileProps {
  company: Company
}

interface EnrichedData {
  summary: string
  keywords: string[]
  signals: { type: string; description: string }[]
  timestamp: string
  source: string
}

export function CompanyProfile({ company }: CompanyProfileProps) {
  const { lists, addToList, savedCompanies, toggleSaved, notes, saveNote } = useStore()
  const listNames = Object.keys(lists)
  const isSaved = savedCompanies.some(c => c.id === company.id)
  
  const [enrichedData, setEnrichedData] = useState<EnrichedData | null>(null)
  const [loading, setLoading] = useState(false)
  const [noteInput, setNoteInput] = useState("")
  const [selectedList, setSelectedList] = useState<string>("")

  // Load initial note
  useEffect(() => {
    setNoteInput(notes[company.id] || "")
  }, [company.id, notes])

  const handleEnrich = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: company.url }),
      })
      const data = await response.json()
      setEnrichedData(data)
    } catch (error) {
      console.error("Enrichment failed", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{company.name}</h1>
          <div className="flex items-center gap-2 mt-2 text-muted-foreground">
            <a href={company.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-primary transition-colors">
              <Globe className="h-4 w-4" />
              {new URL(company.url).hostname}
              <ExternalLink className="h-3 w-3" />
            </a>
            <span>•</span>
            <span>{company.location}</span>
          </div>
        </div>
        <div className="flex gap-2 items-center flex-wrap">
          {listNames.length > 0 && (
            <select 
              className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none focus:ring-2 focus:ring-primary"
              value={selectedList}
              onChange={(e) => {
                setSelectedList(e.target.value)
                if (e.target.value) addToList(e.target.value, company)
              }}
            >
              <option value="">Add to List...</option>
              {listNames.map(name => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          )}
          <Button variant="outline" size="sm">
            <Share2 className="mr-2 h-4 w-4" />
            Share
          </Button>
          <Button variant={isSaved ? "default" : "outline"} size="sm" onClick={() => toggleSaved(company)}>
            <Bookmark className={cn("mr-2 h-4 w-4", isSaved && "fill-current")} />
            {isSaved ? "Saved" : "Save"}
          </Button>
          <Button onClick={handleEnrich} disabled={loading} className="bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white border-0 rounded-xl">
            <Wand2 className="mr-2 h-4 w-4" />
            {loading ? "Enriching..." : "Enrich Data"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                {company.description}
              </p>
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{company.sector}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{company.stage}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>My Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <textarea
                className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder="Add private notes about this company..."
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                onBlur={() => saveNote(company.id, noteInput)}
              />
            </CardContent>
          </Card>

          {enrichedData && (
            <Card className="border-blue-200/40 bg-blue-50/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-600">
                  <Wand2 className="h-5 w-5" />
                  AI Insights
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Summary</h4>
                  <p className="text-sm text-muted-foreground">{enrichedData.summary}</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Keywords</h4>
                  <div className="flex flex-wrap gap-2">
                    {enrichedData.keywords?.map((k: string) => (
                      <Badge key={k} variant="secondary" className="bg-blue-50 text-blue-600 border-blue-200/50">{k}</Badge>
                    ))}
                  </div>
                </div>
                {enrichedData.signals && enrichedData.signals.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-3">Signals Timeline</h4>
                    <div className="space-y-4 border-l-2 border-blue-200/50 ml-2 pl-4">
                      {enrichedData.signals.map((signal, i) => (
                        <div key={i} className="relative">
                          <div className="absolute -left-[23px] top-1 h-2.5 w-2.5 rounded-full bg-blue-500"></div>
                          <Badge variant="outline" className="text-xs mb-1 bg-blue-50 text-blue-600 border-blue-200/50">{signal.type}</Badge>
                          <p className="text-sm text-foreground">{signal.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Key Metrics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Calendar className="h-4 w-4" /> Founded
                </span>
                <span className="font-medium">{company.foundedYear}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground flex items-center gap-2">
                  <DollarSign className="h-4 w-4" /> Total Funding
                </span>
                <span className="font-medium">{company.fundingTotal}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Users className="h-4 w-4" /> Team Size
                </span>
                <span className="font-medium">{company.employeeCount}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-muted-foreground flex items-center gap-2">
                  <MapPin className="h-4 w-4" /> HQ
                </span>
                <span className="font-medium">{company.location}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

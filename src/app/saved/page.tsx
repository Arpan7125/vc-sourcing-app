
"use client"

import { useStore } from "@/lib/store"
import { CompanyTable } from "@/components/features/CompanyTable"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Search, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"

export default function SavedPage() {
  const { savedCompanies, savedSearches, removeSearch } = useStore()
  const router = useRouter()

  const handleRunSearch = (query: any) => {
    const params = new URLSearchParams()
    if (query.searchTerm) params.set("q", query.searchTerm)
    if (query.sectorFilter && query.sectorFilter !== "All") params.set("sector", query.sectorFilter)
    if (query.stageFilter && query.stageFilter !== "All") params.set("stage", query.stageFilter)
    
    router.push(`/companies?${params.toString()}`)
  }

  return (
    <div className="h-full flex-1 flex-col space-y-12 p-8 md:flex">
      <section className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800">Saved Searches</h2>
          <p className="text-slate-500 mt-1">
            Quickly re-run your frequent queries
          </p>
        </div>
        
        {savedSearches.length === 0 ? (
          <div className="flex h-[200px] shrink-0 items-center justify-center rounded-2xl border border-dashed border-slate-200/60 frost-card">
            <div className="mx-auto flex max-w-[420px] flex-col items-center justify-center text-center p-8">
              <p className="text-sm text-muted-foreground">
                You haven&apos;t saved any searches yet. Go to Discover to save one.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {savedSearches.map((search) => (
              <Card key={search.id} className="frost-card hover:border-blue-300/50 hover:bg-white/70 transition-all cursor-pointer" onClick={() => handleRunSearch(search.query)}>
                <CardHeader className="pb-3 text-sm">
                  <CardTitle className="flex justify-between items-center text-base">
                    {search.name}
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={(e) => {
                        e.stopPropagation()
                        removeSearch(search.id)
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    {search.query.searchTerm && <span>Query: "{search.query.searchTerm}"</span>}
                    {search.query.sectorFilter !== "All" && <span>Sector: {search.query.sectorFilter}</span>}
                    {search.query.stageFilter !== "All" && <span>Stage: {search.query.stageFilter}</span>}
                    {!search.query.searchTerm && search.query.sectorFilter === "All" && search.query.stageFilter === "All" && (
                      <span>All Companies</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between space-y-2 mb-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-800">Saved Companies</h2>
            <p className="text-slate-500 mt-1">
              Your shortlisted companies
            </p>
          </div>
        </div>
      
      {savedCompanies.length === 0 ? (
        <div className="flex h-[450px] shrink-0 items-center justify-center rounded-2xl border border-dashed border-slate-200/60 frost-card">
          <div className="mx-auto flex max-w-[420px] flex-col items-center justify-center text-center p-8">
            <h3 className="mt-4 text-lg font-semibold text-slate-700">No saved companies</h3>
            <p className="mb-4 mt-2 text-sm text-muted-foreground">
              You haven&apos;t saved any companies yet. Browse companies and click save to add them here.
            </p>
          </div>
        </div>
      ) : (
        <CompanyTable data={savedCompanies} />
      )}
      </section>
    </div>
  )
}

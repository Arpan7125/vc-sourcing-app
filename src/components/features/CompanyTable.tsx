
"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useStore } from "@/lib/store"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Company } from "@/lib/mock-data"
import { Search, ChevronRight, ChevronUp, ChevronDown, ChevronLeft, Save, Wand2, Navigation } from "lucide-react"

interface CompanyTableProps {
  data: Company[]
}

export function CompanyTable({ data }: CompanyTableProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { saveSearch } = useStore()
  
  const [tableData, setTableData] = React.useState<Company[]>(data)
  const [isSearchingAI, setIsSearchingAI] = React.useState(false)

  React.useEffect(() => {
    setTableData(data)
  }, [data])

  const [searchTerm, setSearchTerm] = React.useState(searchParams.get("q") || "")
  const [sectorFilter, setSectorFilter] = React.useState(searchParams.get("sector") || "All")
  const [stageFilter, setStageFilter] = React.useState(searchParams.get("stage") || "All")

  React.useEffect(() => {
    setSearchTerm(searchParams.get("q") || "")
    setSectorFilter(searchParams.get("sector") || "All")
    setStageFilter(searchParams.get("stage") || "All")
  }, [searchParams])

  const [sortConfig, setSortConfig] = React.useState<{ key: keyof Company; direction: "asc" | "desc" } | null>(null)
  const [currentPage, setCurrentPage] = React.useState(1)
  const itemsPerPage = 10

  const sectors = ["All", ...Array.from(new Set(tableData.map((c) => c.sector)))]
  const stages = ["All", ...Array.from(new Set(tableData.map((c) => c.stage)))]

  const handleSort = (key: keyof Company) => {
    let direction: "asc" | "desc" = "asc"
    if (sortConfig && sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc"
    }
    setSortConfig({ key, direction })
  }

  const processedData = React.useMemo(() => {
    let result = tableData.filter((company) => {
      const matchesSearch = 
        company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.description.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesSector = sectorFilter === "All" || company.sector === sectorFilter
      const matchesStage = stageFilter === "All" || company.stage === stageFilter

      return matchesSearch && matchesSector && matchesStage
    })

    if (sortConfig !== null) {
      result.sort((a, b) => {
        let aValue = a[sortConfig.key] ?? ""
        let bValue = b[sortConfig.key] ?? ""
        
        // Parse money for funding sort
        if (sortConfig.key === 'fundingTotal') {
          aValue = parseFloat(aValue.toString().replace(/[^0-9.-]+/g,"")) || 0
          bValue = parseFloat(bValue.toString().replace(/[^0-9.-]+/g,"")) || 0
        }

        if (aValue < bValue) {
          return sortConfig.direction === "asc" ? -1 : 1
        }
        if (aValue > bValue) {
          return sortConfig.direction === "asc" ? 1 : -1
        }
        return 0
      })
    }

    return result
  }, [data, searchTerm, sectorFilter, stageFilter, sortConfig])

  // Reset page on filter changes
  React.useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, sectorFilter, stageFilter])

  const totalPages = Math.ceil(processedData.length / itemsPerPage)
  const paginatedData = processedData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const performAISearch = async (query: string) => {
    if (!query.trim()) return;
    setIsSearchingAI(true)
    try {
      const res = await fetch('/api/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      })
      if (!res.ok) throw new Error("Search failed")
      const aiCompanies = await res.json()
      if (Array.isArray(aiCompanies) && aiCompanies.length > 0) {
        setTableData(aiCompanies)
        setSearchTerm("")
        setSectorFilter("All")
        setStageFilter("All")
      }
    } catch(e) {
      console.error(e)
      alert("Failed to fetch companies via AI. Please ensure your API key is valid.")
    } finally {
      setIsSearchingAI(false)
    }
  }

  const handleAILocalSearch = () => {
    if ("geolocation" in navigator) {
      setIsSearchingAI(true)
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        performAISearch(`Companies near latitude ${latitude}, longitude ${longitude}`)
      }, () => {
        setIsSearchingAI(false)
        alert("Location access denied. Please type your location in the search bar and use AI Search.")
      });
    } else {
      alert("Geolocation is not supported by your browser")
    }
  }

  const formatCurrency = (value?: string) => {
    if (!value) return "";
    if (!value.includes("$")) return value;
    const numMatches = value.match(/[\d.]+/);
    if (!numMatches) return value;
    const num = parseFloat(numMatches[0]);
    const converted = (num * 83).toFixed(1);
    const finalFormatted = converted.endsWith(".0") ? converted.slice(0, -2) : converted;
    return value.replace("$", "₹").replace(numMatches[0], finalFormatted);
  }

  const SortIcon = ({ columnKey }: { columnKey: keyof Company }) => {
    if (sortConfig?.key !== columnKey) return <ChevronUp className="h-4 w-4 opacity-20 ml-1 inline" />
    return sortConfig.direction === "asc" ? (
      <ChevronUp className="h-4 w-4 ml-1 inline" />
    ) : (
      <ChevronDown className="h-4 w-4 ml-1 inline" />
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 md:max-w-md gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-blue-400" />
            <Input
              placeholder="Search or prompt AI..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && performAISearch(searchTerm)}
              className="pl-9 bg-white/70 border-slate-200/60 text-slate-700 placeholder:text-slate-400 focus-visible:ring-blue-400/50 rounded-xl"
            />
          </div>
          <Button 
            variant="default" 
            onClick={() => performAISearch(searchTerm)}
            disabled={isSearchingAI || !searchTerm.trim()}
            className="bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white whitespace-nowrap rounded-xl shadow-sm transition-all"
          >
            <Wand2 className="h-4 w-4 md:mr-2" />
            <span className="hidden md:inline">{isSearchingAI ? "..." : "AI Search"}</span>
          </Button>
          <Button 
            variant="outline" 
            onClick={handleAILocalSearch}
            disabled={isSearchingAI}
            className="whitespace-nowrap"
          >
            <Navigation className="h-4 w-4 md:mr-2" />
            <span className="hidden md:inline">Near Me</span>
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            className="h-10 rounded-xl border border-slate-200/60 bg-white/60 px-3 py-2 text-sm text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/50"
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
          >
            {sectors.map((sector) => (
              <option key={sector} value={sector}>
                {sector}
              </option>
            ))}
          </select>
          <select
            className="h-10 rounded-xl border border-slate-200/60 bg-white/60 px-3 py-2 text-sm text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/50"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
          >
            {stages.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
          <Button 
            variant="outline"
            className="bg-white/50 border-slate-200/60 hover:bg-white/70 text-slate-600 rounded-xl transition-colors pointer-events-auto"
            onClick={() => {
              const name = prompt("Enter a name for this search:")
              if (name) {
                saveSearch({
                  id: Math.random().toString(36).substring(7),
                  name,
                  query: { searchTerm, sectorFilter, stageFilter }
                })
              }
            }}
          >
            <Save className="mr-2 h-4 w-4" />
            Save Search
          </Button>
        </div>
      </div>

      <div className="rounded-2xl frost-card border border-slate-200/50 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/60">
            <TableRow className="border-b border-slate-200/40 hover:bg-transparent">
              <TableHead className="w-[250px] cursor-pointer text-slate-600 font-semibold" onClick={() => handleSort('name')}>
                Company <SortIcon columnKey="name" />
              </TableHead>
              <TableHead className="cursor-pointer text-slate-600 font-semibold" onClick={() => handleSort('sector')}>
                Sector <SortIcon columnKey="sector" />
              </TableHead>
              <TableHead className="cursor-pointer text-slate-600 font-semibold" onClick={() => handleSort('stage')}>
                Stage <SortIcon columnKey="stage" />
              </TableHead>
              <TableHead className="cursor-pointer text-slate-600 font-semibold" onClick={() => handleSort('location')}>
                Location <SortIcon columnKey="location" />
              </TableHead>
              <TableHead className="text-right cursor-pointer text-slate-600 font-semibold" onClick={() => handleSort('fundingTotal')}>
                Funding <SortIcon columnKey="fundingTotal" />
              </TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No results found.
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((company) => (
                <TableRow 
                  key={company.id} 
                  className="cursor-pointer"
                  onClick={() => router.push(`/companies/${company.id}`)}
                >
                  <TableCell>
                    <div>
                      <div className="font-medium">{company.name}</div>
                      <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                        {company.description}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="rounded-sm font-normal">
                      {company.sector}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="rounded-sm font-normal">
                      {company.stage}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{company.location}</TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(company.fundingTotal)}</TableCell>
                  <TableCell>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      
      <div className="flex items-center justify-between px-2">
        <div className="text-sm text-muted-foreground">
          Showing {Math.min((currentPage - 1) * itemsPerPage + 1, processedData.length)} to {Math.min(currentPage * itemsPerPage, processedData.length)} of {processedData.length} companies
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          <div className="text-sm font-medium">
            Page {currentPage} of {Math.max(1, totalPages)}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  )
}


"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LayoutDashboard, List, Bookmark, Settings, Database, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { useState } from "react"

const navigation = [
  { name: "Discover", href: "/companies", icon: LayoutDashboard },
  { name: "My Lists", href: "/lists", icon: List },
  { name: "Saved", href: "/saved", icon: Bookmark },
  { name: "Settings", href: "/settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/companies?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery("")
    }
  }

  return (
    <div className="flex h-full w-64 flex-col frost-sidebar text-foreground overflow-hidden">
      {/* Brand */}
      <div className="flex h-16 items-center border-b border-slate-200/60 px-6">
        <div className="flex items-center gap-2.5 font-semibold text-lg">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
            <Database className="h-4 w-4 text-white" />
          </div>
          <span className="text-slate-800 font-bold tracking-tight">VCSource.ai</span>
        </div>
      </div>

      {/* Search */}
      <div className="p-4 border-b border-slate-200/40">
        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Quick search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9 bg-white/60 border-slate-200/60 text-slate-700 placeholder:text-slate-400 focus-visible:ring-1 focus-visible:ring-blue-400/50 rounded-xl"
          />
        </form>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {navigation.map((item) => {
            const isActive = pathname.startsWith(item.href)
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "group flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-blue-500/10 text-blue-600 shadow-sm border border-blue-200/40"
                    : "text-slate-500 hover:bg-white/50 hover:text-slate-700"
                )}
              >
                <item.icon
                  className={cn(
                    "mr-3 h-[18px] w-[18px] flex-shrink-0 transition-colors",
                    isActive ? "text-blue-500" : "text-slate-400 group-hover:text-slate-600"
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* User Profile */}
      <div className="border-t border-slate-200/40 p-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-xs font-bold text-white shadow-sm">
            JD
          </div>
          <div className="text-sm">
            <p className="font-semibold text-slate-700">John Doe</p>
            <p className="text-xs text-slate-400">Analyst</p>
          </div>
        </div>
      </div>
    </div>
  )
}

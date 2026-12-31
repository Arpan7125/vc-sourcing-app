"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LayoutDashboard, List, Bookmark, Database, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { useState } from "react"

const navigation = [
  { name: "Discover", href: "/companies", icon: LayoutDashboard },
  { name: "My Lists", href: "/lists", icon: List },
  { name: "Saved", href: "/saved", icon: Bookmark },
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
    <header className="flex flex-col frost-sidebar text-foreground md:h-full md:w-60 md:flex-shrink-0">
      <Link href="/companies" className="flex h-14 items-center gap-2.5 px-5 md:h-16 md:border-b md:border-slate-200/60">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600">
          <Database className="h-4 w-4 text-white" aria-hidden="true" />
        </span>
        <span className="text-lg font-bold tracking-tight text-slate-800">VCSource.ai</span>
      </Link>

      <form onSubmit={handleSearch} role="search" className="relative hidden p-4 md:block">
        <Search className="absolute left-6.5 top-6.5 h-4 w-4 text-slate-500" aria-hidden="true" />
        <Input
          aria-label="Quick search"
          placeholder="Quick search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="h-9 rounded-xl border-slate-300 bg-white/70 pl-9 text-slate-700 placeholder:text-slate-500"
        />
      </form>

      <nav aria-label="Main" className="flex gap-1 px-3 pb-3 md:flex-1 md:flex-col">
        {navigation.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link
              key={item.name}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors md:gap-3",
                isActive ? "bg-blue-600/10 text-blue-700" : "text-slate-600 hover:bg-white/60 hover:text-slate-800",
              )}
            >
              <item.icon className="h-[18px] w-[18px] flex-shrink-0" aria-hidden="true" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      <p className="hidden px-5 pb-5 text-xs leading-relaxed text-slate-600 md:block">
        Notes, lists and saved items stay in this browser.
      </p>
    </header>
  )
}

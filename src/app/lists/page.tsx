
"use client"

import * as React from "react"
import { useStore } from "@/lib/store"
import { CompanyTable } from "@/components/features/CompanyTable"
import { Button } from "@/components/ui/button"
import { Plus, Download } from "lucide-react"

export default function ListsPage() {
  const { lists, createList } = useStore()
  const listNames = Object.keys(lists)

  const [isCreating, setIsCreating] = React.useState(false)
  const [newListName, setNewListName] = React.useState("")

  const handleCreateList = () => {
    if (newListName.trim()) {
      createList(newListName.trim())
      setNewListName("")
      setIsCreating(false)
    }
  }

  const handleExport = (listName: string) => {
    const companies = lists[listName]
    if (!companies || companies.length === 0) return

    const headers = ['ID', 'Name', 'Sector', 'Stage', 'Location', 'Funding', 'URL']
    const csvContent = [
      headers.join(','),
      ...companies.map(c => [
        c.id,
        `"${c.name}"`,
        `"${c.sector}"`,
        `"${c.stage}"`,
        `"${c.location}"`,
        `"${c.fundingTotal}"`,
        `"${c.url}"`
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `${listName.replace(/\s+/g, '_')}_export.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="h-full flex-1 flex-col space-y-8 p-8 md:flex">
      <div className="flex items-center justify-between space-y-2 mb-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800">My Lists</h2>
          <p className="text-slate-500 mt-1">
            Manage your sourcing lists
          </p>
        </div>
        <div className="flex gap-2">
          {isCreating ? (
            <div className="flex items-center gap-2">
              <input
                className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="List name"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreateList()}
                autoFocus
              />
              <Button size="sm" onClick={handleCreateList}>Save</Button>
              <Button size="sm" variant="ghost" onClick={() => setIsCreating(false)}>Cancel</Button>
            </div>
          ) : (
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create List
            </Button>
          )}
        </div>
      </div>
      
      {listNames.length === 0 ? (
        <div className="flex h-[450px] shrink-0 items-center justify-center rounded-2xl border border-dashed border-slate-200/60 frost-card">
          <div className="mx-auto flex max-w-[420px] flex-col items-center justify-center text-center p-8">
            <h3 className="mt-4 text-lg font-semibold text-slate-700">No lists created</h3>
            <p className="mb-4 mt-2 text-sm text-muted-foreground">
              You haven&apos;t created any lists yet. Create one to start organizing companies.
            </p>
            {!isCreating && (
              <Button size="sm" onClick={() => setIsCreating(true)} className="bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white rounded-xl">
                Create List
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {listNames.map(name => (
             <div key={name} className="space-y-4">
               <div className="flex items-center justify-between">
                 <h3 className="text-xl font-semibold text-blue-600">{name}</h3>
                 <Button variant="outline" size="sm" onClick={() => handleExport(name)}>
                   <Download className="mr-2 h-4 w-4" />
                   Export CSV
                 </Button>
               </div>
               {lists[name].length > 0 ? (
                 <CompanyTable data={lists[name]} />
               ) : (
                 <p className="text-sm text-muted-foreground">No companies in this list.</p>
               )}
             </div>
          ))}
        </div>
      )}
    </div>
  )
}

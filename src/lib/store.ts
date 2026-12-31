import { useSyncExternalStore } from "react"
import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Company } from "./companies"
import type { Filters } from "./search"

export interface SavedSearch {
  id: string
  name: string
  filters: Filters
}

interface AppState {
  savedCompanies: Company[]
  lists: Record<string, Company[]>
  notes: Record<string, string>
  savedSearches: SavedSearch[]
  toggleSaved: (company: Company) => void
  createList: (name: string) => void
  deleteList: (name: string) => void
  addToList: (listName: string, company: Company) => void
  removeFromList: (listName: string, companyId: string) => void
  saveNote: (companyId: string, note: string) => void
  saveSearch: (name: string, filters: Filters) => void
  removeSearch: (id: string) => void
}

const STORAGE_KEY = "vc-sourcing-storage"
const EMPTY = { savedCompanies: [], lists: {}, notes: {}, savedSearches: [] }

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      ...EMPTY,
      toggleSaved: (company) =>
        set((state) => ({
          savedCompanies: state.savedCompanies.some((c) => c.id === company.id)
            ? state.savedCompanies.filter((c) => c.id !== company.id)
            : [...state.savedCompanies, company],
        })),
      createList: (name) =>
        set((state) => (Object.hasOwn(state.lists, name) ? state : { lists: { ...state.lists, [name]: [] } })),
      deleteList: (name) =>
        set((state) => ({ lists: Object.fromEntries(Object.entries(state.lists).filter(([key]) => key !== name)) })),
      addToList: (listName, company) =>
        set((state) => {
          const list = state.lists[listName] ?? []
          if (list.some((c) => c.id === company.id)) return state
          return { lists: { ...state.lists, [listName]: [...list, company] } }
        }),
      removeFromList: (listName, companyId) =>
        set((state) => ({
          lists: { ...state.lists, [listName]: (state.lists[listName] ?? []).filter((c) => c.id !== companyId) },
        })),
      saveNote: (companyId, note) => set((state) => ({ notes: { ...state.notes, [companyId]: note } })),
      saveSearch: (name, filters) =>
        set((state) => ({ savedSearches: [...state.savedSearches, { id: crypto.randomUUID(), name, filters }] })),
      removeSearch: (id) => set((state) => ({ savedSearches: state.savedSearches.filter((s) => s.id !== id) })),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      // Version 0 held the invented sample companies, whose pages no longer exist.
      migrate: () => EMPTY as unknown as AppState,
    },
  ),
)

// Another tab saved something. Without this, the next change here would overwrite it.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY && event.newValue) useStore.persist.rehydrate()
  })
}

/** False on the server and first paint, when saved data is not known yet. */
export const useHydrated = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )

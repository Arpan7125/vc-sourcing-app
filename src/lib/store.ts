
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Company } from './mock-data'

export interface SavedSearch {
  id: string
  name: string
  query: {
    searchTerm: string
    sectorFilter: string
    stageFilter: string
  }
}

interface AppState {
  savedCompanies: Company[]
  lists: Record<string, Company[]>
  notes: Record<string, string>
  savedSearches: SavedSearch[]
  toggleSaved: (company: Company) => void
  createList: (name: string) => void
  addToList: (listName: string, company: Company) => void
  removeFromList: (listName: string, companyId: string) => void
  saveNote: (companyId: string, note: string) => void
  saveSearch: (search: SavedSearch) => void
  removeSearch: (id: string) => void
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      savedCompanies: [],
      lists: {},
      notes: {},
      savedSearches: [],
      toggleSaved: (company) =>
        set((state) => {
          const isSaved = state.savedCompanies.some((c) => c.id === company.id)
          return {
            savedCompanies: isSaved
              ? state.savedCompanies.filter((c) => c.id !== company.id)
              : [...state.savedCompanies, company],
          }
        }),
      createList: (name) =>
        set((state) => ({
          lists: { ...state.lists, [name]: [] },
        })),
      addToList: (listName, company) =>
        set((state) => {
          const list = state.lists[listName] || []
          if (list.some((c) => c.id === company.id)) return state
          return {
            lists: { ...state.lists, [listName]: [...list, company] },
          }
        }),
      removeFromList: (listName, companyId) =>
        set((state) => ({
          lists: {
            ...state.lists,
            [listName]: state.lists[listName]?.filter((c) => c.id !== companyId) || [],
          },
        })),
      saveNote: (companyId, note) =>
        set((state) => ({
          notes: { ...state.notes, [companyId]: note },
        })),
      saveSearch: (search) =>
        set((state) => ({
          savedSearches: [...state.savedSearches, search],
        })),
      removeSearch: (id) =>
        set((state) => ({
          savedSearches: state.savedSearches.filter((s) => s.id !== id),
        })),
    }),
    {
      name: 'vc-sourcing-storage',
    }
  )
)

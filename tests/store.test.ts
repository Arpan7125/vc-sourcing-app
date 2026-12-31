import { expect, it, vi } from "vitest"

const load = async (saved: unknown) => {
  const items = new Map([["vc-sourcing-storage", JSON.stringify(saved)]])
  vi.stubGlobal("localStorage", { getItem: (k: string) => items.get(k) ?? null, setItem: (k: string, v: string) => items.set(k, v), removeItem: (k: string) => items.delete(k) })
  const window = Object.assign(new EventTarget(), { localStorage })
  vi.stubGlobal("window", window)
  vi.resetModules()
  return (await import("@/lib/store")).useStore
}
const company = { id: "a", name: "A" } as never

it("removes the invented companies saved by the first version", async () => {
  const store = await load({ version: 0, state: { savedCompanies: [{ id: "1", name: "Solaris AI" }], lists: { Old: [{ id: "1" }] } } })
  expect(store.getState()).toMatchObject({ savedCompanies: [], lists: {}, notes: {}, savedSearches: [] })
})

it("keeps what the current version saved", async () => {
  const store = await load({ version: 1, state: { savedCompanies: [company], lists: {}, notes: { a: "Call" }, savedSearches: [] } })
  expect(store.getState()).toMatchObject({ savedCompanies: [company], notes: { a: "Call" } })
})

it("does not empty a list when its name is used again, or add a company twice", async () => {
  const { getState } = await load({ version: 1, state: {} })
  getState().createList("Health")
  getState().addToList("Health", company)
  getState().addToList("Health", company)
  getState().createList("Health")
  expect(getState().lists).toEqual({ Health: [company] })
})

it("keeps what another tab saved", async () => {
  const store = await load({ version: 1, state: {} })
  const other = JSON.stringify({ version: 1, state: { savedCompanies: [], lists: {}, notes: { a: "From tab A" }, savedSearches: [] } })
  localStorage.setItem("vc-sourcing-storage", other)
  window.dispatchEvent(Object.assign(new Event("storage"), { key: "vc-sourcing-storage", newValue: other }))
  store.getState().toggleSaved(company)
  expect(JSON.parse(localStorage.getItem("vc-sourcing-storage")!).state).toMatchObject({ notes: { a: "From tab A" }, savedCompanies: [company] })
})

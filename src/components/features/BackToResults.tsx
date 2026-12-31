"use client"

import { useSyncExternalStore } from "react"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"

const KEY = "last-results"

/** Kept per tab, so the link on a company page returns to the search the visitor came from. */
export const rememberResults = (address: string) => sessionStorage.setItem(KEY, address)

export function BackToResults() {
  const address = useSyncExternalStore(
    () => () => {},
    () => sessionStorage.getItem(KEY) ?? "",
    () => "",
  )
  return (
    <Link
      href={address ? `/companies?${address}` : "/companies"}
      className="inline-flex items-center gap-1 py-1 text-sm text-blue-700 hover:underline"
    >
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      {address ? "Back to results" : "All companies"}
    </Link>
  )
}

import { expect, it } from "vitest"
import { keepProven } from "@/lib/gemini"

const shown = (page: string, quote: string) => keepProven([{ type: "Customers", quote }], page).map((s) => s.quote)

it.each([
  ["We do not work with U.S. banks or hospitals today.", "banks or hospitals today"],
  ["It is not true that Acme Inc. serves 500 banks today.", "serves 500 banks today"],
  ["We never asked Dr. Rao to run hospitals for us.", "Rao to run hospitals for us"],
])("keeps the start of the sentence: %s", (page, quote) => {
  expect(shown(`Hello there. ${page} Bye now.`, quote)).toEqual([page])
})

it("shows nothing when the sentence is too long to show whole", () => {
  expect(shown(`We do not ${"really ".repeat(80)}serve 500 banks today.`, "serve 500 banks today")).toEqual([])
})

it("handles letters that change length in lower case", () => {
  expect(shown("İİİ ofisi. We serve 500 banks a day.", "We serve 500 banks a day.")).toEqual(["We serve 500 banks a day."])
})

it("reads numbers with points as part of the sentence", () => {
  expect(shown("Big news. We raised $1.5M from angels. More soon.", "raised $1.5M from angels")).toEqual(["We raised $1.5M from angels."])
})

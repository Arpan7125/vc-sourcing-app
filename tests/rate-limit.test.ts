import { expect, it } from "vitest"
import { allowRequest } from "@/lib/rate-limit"

const from = (ip: string) => new Request("https://app.test/api/x", { headers: { "x-forwarded-for": ip } })

it("lets a visitor back in after a minute", () => {
  expect(allowRequest(from("1.1.1.1"), 1, 0)).toBe(true)
  expect(allowRequest(from("1.1.1.1"), 1, 59_999)).toBe(false)
  expect(allowRequest(from("1.1.1.1"), 1, 60_000)).toBe(true)
})

it("does not forget a busy visitor when many others arrive", () => {
  expect(allowRequest(from("2.2.2.2"), 1, 0)).toBe(true)
  for (let i = 0; i < 6000; i++) allowRequest(from(`v${i}`), 1, 1)
  expect(allowRequest(from("2.2.2.2"), 1, 2)).toBe(false)
})

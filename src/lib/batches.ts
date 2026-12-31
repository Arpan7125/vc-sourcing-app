const SEASONS = ["Winter", "Spring", "Summer", "Fall"]

/** Sortable number for a batch such as "Fall 2026". */
export function batchOrder(batch: string) {
  const [season, year] = batch.split(" ")
  return Number(year) * 10 + SEASONS.indexOf(season)
}

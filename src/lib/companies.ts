export interface Company {
  /** Y Combinator's own slug for the company. */
  id: string
  name: string
  url: string
  description: string
  industry: string
  tags: string[]
  location: string
  batch: string
  teamSize: number | null
  hiring: boolean
  ycUrl: string
}

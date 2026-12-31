# VCSource.ai

Find recent startups, read what their websites say about them, and keep notes and lists.

[![CI](https://github.com/Arpan7125/vc-sourcing-app/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Arpan7125/vc-sourcing-app/actions/workflows/ci.yml)

**[Try the demo](https://vc-sourcing-app.vercel.app)**. No account needed.

![Searching for robotics companies that are hiring](docs/discover.png)

## What it does

- **Search in plain English.** "healthcare in the UK" becomes the filters Healthcare and United Kingdom.
- **Read a company's website.** The server fetches the page and shows how the company describes itself, with links to pages such as careers and pricing.
- **Save companies and searches, make lists and write notes.** They stay in your browser. Lists export to CSV.

## Where the facts come from

The directory holds active startups from Y Combinator's 2025 and 2026 batches, taken from the unofficial [yc-oss API](https://github.com/yc-oss/api). The app shows the date of the data. It is not affiliated with Y Combinator.

The first version, from February 2026, showed ten invented companies, asked the AI to generate more, and filled gaps with made-up news. I rebuilt that part in December 2026. Now:

- The AI never supplies companies. It only turns a search into filters, and the filters run on the directory.
- The AI summarises only the text of the company's page. It can also point out passages about customers, hiring or funding. Those are shown in the page's own words, and the server drops any passage that is not on the page.
- If a website can't be read, the app says so.

A summary can still be wrong, so the page's own description or title is shown above it.

## Run it

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

It works without any keys. For Gemini, copy `.env.example` to `.env.local` and add a key. Without one, search uses keyword rules and company pages show the site's own description.

```bash
npm test              # unit and API tests
npm run update-data   # fetch the latest companies
```

## How it is built

Next.js, React, TypeScript, Tailwind CSS and Zustand. Vitest for tests.

| File | What it does |
| --- | --- |
| `src/lib/search.ts` | Turns a search into filters and applies them |
| `src/lib/site.ts` | Fetches a company website safely |
| `src/lib/gemini.ts` | The two Gemini requests and the check on quoted passages |
| `src/app/api/` | `POST /api/search` and `POST /api/enrich` |
| `scripts/update-companies.mjs` | Refreshes `src/data/companies.json` |

The website reader takes a company id, not an address. It allows only public addresses, checks every redirect, and limits time and size.

## Limits

- Only Y Combinator companies, and only as current as the last data update.
- The source has no funding amounts, so the app shows none.
- Websites that need JavaScript to show their text give little to read.
- The request limit is kept per server, so it slows heavy use but doesn't fully stop it.

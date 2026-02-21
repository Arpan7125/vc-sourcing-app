<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.1.6-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19.2-61DAFB?logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss" alt="Tailwind" />
  <img src="https://img.shields.io/badge/Gemini_AI-2.5_Flash-8E75B2?logo=google" alt="Gemini" />
  <img src="https://img.shields.io/badge/Deployed_on-Vercel-000?logo=vercel" alt="Vercel" />
</p>

# VCSource.ai — AI-Powered VC Sourcing Platform

> A modern, AI-driven startup sourcing tool built for venture capital analysts to discover, evaluate, and manage investment opportunities — all from a single premium dashboard.

🔗 **Live Demo:** [https://vc-sourcing-app.vercel.app](https://vc-sourcing-app.vercel.app)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Core Modules — Detailed Explanation](#core-modules--detailed-explanation)
  - [1. Discover Page & Company Table](#1-discover-page--company-table)
  - [2. AI-Powered Search (Gemini API)](#2-ai-powered-search-gemini-api)
  - [3. Company Profile & AI Data Enrichment](#3-company-profile--ai-data-enrichment)
  - [4. Saved Companies & Searches](#4-saved-companies--searches)
  - [5. Custom Lists & CSV Export](#5-custom-lists--csv-export)
  - [6. State Management (Zustand)](#6-state-management-zustand)
  - [7. UI/UX — Frosted Glass Design System](#7-uiux--frosted-glass-design-system)
- [API Routes](#api-routes)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)

---

## Overview

**VCSource.ai** is a full-stack Next.js 16 application that simulates and implements a professional VC deal-sourcing pipeline. It combines a curated mock database of 10 startups with **Google Gemini AI** to let analysts:

1. **Discover** startups through manual search or AI-generated queries
2. **Enrich** company profiles by scraping real websites and analyzing them with Gemini
3. **Organize** deals into saved lists, export to CSV, and take private notes
4. **Evaluate** companies with sortable, filterable, paginated data tables

The platform features a **premium frosted-glass UI** with a cool blue-grey color palette, floating panel architecture, and smooth micro-interactions — designed to look and feel like a high-end SaaS product.

---

## Key Features

| Feature                    | Description                                                                         |
| -------------------------- | ----------------------------------------------------------------------------------- |
| 🔍 **Smart Search**        | Filter companies by name, sector, and funding stage                                 |
| 🤖 **AI Search**           | Natural language queries powered by Gemini 2.5 Flash (e.g., "EV startups in India") |
| 📊 **Sortable Data Table** | Click-to-sort on any column (name, sector, stage, location, funding)                |
| 📄 **Pagination**          | Navigate through results with Previous/Next controls                                |
| 🏢 **Company Profiles**    | Detailed view with key metrics, overview, and notes                                 |
| 🧠 **AI Data Enrichment**  | Scrapes company websites + Gemini analysis for summaries, keywords, and signals     |
| 💾 **Save Companies**      | Bookmark companies for quick access later                                           |
| 🔖 **Save Searches**       | Save filter combinations and re-run them instantly                                  |
| 📋 **Custom Lists**        | Create named lists (e.g., "Series A FinTech") and organize companies                |
| 📥 **CSV Export**          | Export any list to a downloadable CSV file                                          |
| 📝 **Private Notes**       | Add personal notes to any company profile                                           |
| 💱 **Currency Display**    | Funding amounts displayed in ₹ (INR) with automatic conversion                      |
| 🧊 **Frosted Glass UI**    | Premium light-mode design with glassmorphism and floating panels                    |

---

## Tech Stack

| Layer          | Technology                    | Purpose                                    |
| -------------- | ----------------------------- | ------------------------------------------ |
| **Framework**  | Next.js 16.1.6 (App Router)   | Full-stack React framework with SSR/SSG    |
| **Language**   | TypeScript 5                  | Type-safe development                      |
| **UI Library** | React 19                      | Component-based UI                         |
| **Styling**    | Tailwind CSS 4                | Utility-first CSS                          |
| **State**      | Zustand 5 + Persist           | Global state with localStorage persistence |
| **AI**         | Google Gemini 2.5 Flash       | Natural language search + data enrichment  |
| **Scraping**   | Cheerio                       | Server-side HTML parsing for enrichment    |
| **Icons**      | Lucide React                  | Clean, consistent icon set                 |
| **Components** | Radix UI + shadcn/ui patterns | Accessible, composable UI primitives       |
| **Animation**  | Framer Motion                 | Smooth transitions and micro-animations    |
| **Deployment** | Vercel                        | Edge deployment with serverless functions  |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        BROWSER (Client)                     │
│                                                             │
│  ┌──────────┐  ┌────────────┐  ┌───────┐  ┌──────┐        │
│  │ Discover │  │  Company   │  │ Saved │  │ Lists│        │
│  │  Page    │  │  Profile   │  │ Page  │  │ Page │        │
│  └────┬─────┘  └─────┬──────┘  └───┬───┘  └──┬───┘        │
│       │              │             │          │             │
│       └──────────────┴─────────────┴──────────┘             │
│                        │                                    │
│              ┌─────────▼─────────┐                         │
│              │   Zustand Store   │ ◄── localStorage         │
│              │  (Persistent)     │     (vc-sourcing-storage) │
│              └───────────────────┘                         │
└────────────────────────┬────────────────────────────────────┘
                         │ API Calls
┌────────────────────────▼────────────────────────────────────┐
│                     SERVER (Next.js API Routes)             │
│                                                             │
│  ┌──────────────────┐    ┌─────────────────────────┐       │
│  │ POST /api/       │    │ POST /api/enrich        │       │
│  │    companies     │    │                         │       │
│  │                  │    │  1. Scrape website       │       │
│  │  Gemini AI       │    │     (Cheerio)            │       │
│  │  generates       │    │  2. Send to Gemini AI    │       │
│  │  company data    │    │  3. Return enriched data │       │
│  └────────┬─────────┘    └──────────┬──────────────┘       │
│           │                         │                       │
│           └────────────┬────────────┘                       │
│                        │                                    │
│              ┌─────────▼─────────┐                         │
│              │  Google Gemini    │                          │
│              │  2.5 Flash API    │                          │
│              └───────────────────┘                         │
└─────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
vc-sourcing-app/
├── src/
│   ├── app/                          # Next.js App Router pages
│   │   ├── layout.tsx                # Root layout — floating island architecture
│   │   ├── page.tsx                  # Landing / redirect
│   │   ├── globals.css               # Design system — frost glass utilities
│   │   ├── companies/
│   │   │   ├── page.tsx              # Discover page
│   │   │   └── [id]/page.tsx         # Dynamic company profile route
│   │   ├── saved/page.tsx            # Saved companies & searches
│   │   ├── lists/page.tsx            # Custom lists management
│   │   └── api/
│   │       ├── companies/route.ts    # AI Search endpoint (Gemini)
│   │       └── enrich/route.ts       # Enrichment endpoint (Scrape + Gemini)
│   ├── components/
│   │   ├── layout/
│   │   │   └── Sidebar.tsx           # Navigation sidebar
│   │   ├── features/
│   │   │   ├── CompanyTable.tsx       # Data table with search, sort, filter, paginate
│   │   │   └── CompanyProfile.tsx     # Detailed company view with enrichment
│   │   └── ui/                       # shadcn/ui base components
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── input.tsx
│   │       ├── table.tsx
│   │       ├── badge.tsx
│   │       └── tabs.tsx
│   └── lib/
│       ├── mock-data.ts              # Company interface + 10 seed companies
│       ├── store.ts                  # Zustand persistent state store
│       └── utils.ts                  # Utility functions (cn helper)
├── package.json
├── tsconfig.json
├── next.config.ts
└── .env.local                        # GEMINI_API_KEY (not committed)
```

---

## Core Modules — Detailed Explanation

### 1. Discover Page & Company Table

**Files:** `src/app/companies/page.tsx`, `src/components/features/CompanyTable.tsx`

The Discover page is the primary interface of the application. It renders a **sortable, filterable, and paginated data table** of startup companies.

**How it works:**

- The page loads 10 mock companies from `src/lib/mock-data.ts`
- Users can **text search** by company name or description using the search input
- **Sector filter** dropdown narrows results by industry (CleanTech, FinTech, BioTech, etc.)
- **Stage filter** dropdown narrows results by funding stage (Seed, Series A, B, C)
- **Column sorting** — clicking any table header (Company, Sector, Stage, Location, Funding) sorts the data ascending/descending with visual arrow indicators
- **Pagination** — results are paginated with 10 companies per page, with Previous/Next navigation and page count display
- **Currency conversion** — all funding amounts are automatically converted from USD to INR (₹) using a fixed exchange rate multiplied by 83, displayed in the table

**Key implementation detail:**

```typescript
// Currency conversion logic in CompanyTable.tsx
const formatFunding = (funding?: string) => {
  if (!funding) return "N/A";
  const numStr = funding.replace(/[^0-9.]/g, "");
  const num = parseFloat(numStr);
  if (isNaN(num)) return funding;
  const inrCrores = num * 83; // USD to INR approximate
  return `₹${inrCrores}M`;
};
```

---

### 2. AI-Powered Search (Gemini API)

**File:** `src/app/api/companies/route.ts`

This is the **core AI feature** of the application. When a user clicks the "AI Search" button, the query is sent to Google's Gemini 2.5 Flash model, which generates realistic company data matching the search.

**How it works:**

1. User types a natural language query (e.g., "EV startups in Bangalore", "Series A FinTech companies")
2. The frontend POSTs the query to `/api/companies`
3. The API constructs a carefully engineered prompt that asks Gemini to act as a "VC analyst database"
4. Gemini returns a JSON array of up to 5 matching companies with realistic data
5. The response is parsed (with regex fallback to extract JSON from conversational text) and displayed in the table

**Prompt engineering highlights:**

- The prompt explicitly requests a specific JSON interface shape
- It instructs the model to use **real data** for known companies
- For location-based queries, it infers the nearest tech hub
- Raw text is post-processed with regex (`/\[\s\S*\]/`) to extract just the JSON array

**Example queries that work:**

- `"companies near me"` (with geolocation)
- `"AI healthcare startups"`
- `"Google, Microsoft, Apple"` (returns real company data)
- `"Electric vehicle companies in India"`

---

### 3. Company Profile & AI Data Enrichment

**Files:** `src/app/companies/[id]/page.tsx`, `src/components/features/CompanyProfile.tsx`, `src/app/api/enrich/route.ts`

Each company has a detailed profile page (`/companies/[id]`) with an **AI Enrich Data** button that performs **real-time web scraping + AI analysis**.

**Enrichment pipeline (3 stages):**

1. **Web Scraping (Cheerio):**
   - The API fetches the company's actual website URL
   - Uses Cheerio to parse HTML and extract:
     - `<title>` tag
     - `<meta name="description">` content
     - `<meta name="keywords">` content
     - OpenGraph metadata as fallback
   - Has an 8-second timeout with AbortController for resilience

2. **AI Analysis (Gemini):**
   - Scraped data is sent to Gemini with a VC analyst prompt
   - Gemini generates:
     - **Summary** — 2-3 sentence company value proposition
     - **Keywords** — 5 relevant industry/technology keywords
     - **Signals** — Investment signals (Traction, Hiring, Product, News)

3. **Graceful Fallback:**
   - If scraping fails → continues with empty scraped data
   - If Gemini fails → returns mock enrichment data
   - If no API key → returns scrape-based data with a note

**Company profile also includes:**

- Key Metrics card (founded year, funding, team size, HQ)
- Badge display for sector and stage
- Private notes textarea (persisted to localStorage)
- Save/bookmark toggle
- Add to custom list dropdown
- External website link

---

### 4. Saved Companies & Searches

**File:** `src/app/saved/page.tsx`

The Saved page provides two sections:

1. **Saved Searches** — stored filter combinations (search term + sector + stage) displayed as clickable cards. Clicking a card re-runs that exact query on the Discover page via URL parameters.

2. **Saved Companies** — bookmarked companies displayed in the same CompanyTable component with full search/sort/filter capabilities.

Both are persisted via Zustand's localStorage middleware, so data survives browser refreshes and sessions.

---

### 5. Custom Lists & CSV Export

**File:** `src/app/lists/page.tsx`

Users can create **named lists** (e.g., "Series A FinTech Q1", "India Deep Tech") to organize companies for different deal flows.

**Features:**

- **Create List** — create with a custom name
- **Add to List** — from any company profile via a dropdown
- **View Lists** — each list shows its companies in a full CompanyTable
- **CSV Export** — one-click export generates a downloadable `.csv` file with columns: ID, Name, Sector, Stage, Location, Funding, URL

**CSV generation logic:**

```typescript
const csvContent = [
  headers.join(","),
  ...companies.map((c) =>
    [
      c.id,
      `"${c.name}"`,
      `"${c.sector}"`,
      `"${c.stage}"`,
      `"${c.location}"`,
      `"${c.fundingTotal}"`,
      `"${c.url}"`,
    ].join(","),
  ),
].join("\n");

const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
// Creates a temporary download link and triggers it
```

---

### 6. State Management (Zustand)

**File:** `src/lib/store.ts`

The app uses **Zustand** with the `persist` middleware for client-side state management. All user actions are stored in one global store and automatically persisted to `localStorage` under the key `vc-sourcing-storage`.

**State shape:**

```typescript
interface AppState {
  savedCompanies: Company[]; // Bookmarked companies
  lists: Record<string, Company[]>; // Named lists (key = list name)
  notes: Record<string, string>; // Private notes (key = company ID)
  savedSearches: SavedSearch[]; // Saved filter combinations

  // Actions
  toggleSaved: (company) => void;
  createList: (name) => void;
  addToList: (listName, company) => void;
  removeFromList: (listName, companyId) => void;
  saveNote: (companyId, note) => void;
  saveSearch: (search) => void;
  removeSearch: (id) => void;
}
```

**Why Zustand over Redux/Context:**

- Zero boilerplate — no providers, reducers, or action creators
- Built-in `persist` middleware for localStorage
- Works seamlessly with Next.js App Router and React Server Components
- ~1KB bundle size

---

### 7. UI/UX — Frosted Glass Design System

**File:** `src/app/globals.css`

The application features a custom **frosted glass design system** inspired by premium fintech and CBDC interfaces.

**Design principles:**

- **Floating Island Architecture** — sidebar and main content are visually separate, rounded panels with padding between them
- **Frosted Glass Effect** — `backdrop-blur-2xl` combined with semi-transparent white backgrounds creates depth
- **Cool Blue-Grey Palette** — professional, calm color scheme using `hsl(210, 25%, 93%)` backgrounds with slate text
- **Blue/Cyan Gradient Accents** — primary CTAs use `from-blue-500 to-cyan-400` gradients
- **Generous Rounding** — `rounded-[2rem]` on major containers for a modern, soft aesthetic

**Custom CSS utility classes:**
| Class | Effect |
|-------|--------|
| `.frost` | Basic frosted glass — white/50 background, blur, blue shadow |
| `.frost-card` | Card-level frost — white/60 background, rounded-2xl, subtle border |
| `.frost-sidebar` | Sidebar panel — white/70 background, rounded-[2rem], fixed width |
| `.frost-panel` | Main content panel — white/50 background, rounded-[2rem], flex-grow |

---

## API Routes

### `POST /api/companies`

AI-powered company search using Google Gemini.

| Field   | Type     | Description                   |
| ------- | -------- | ----------------------------- |
| `query` | `string` | Natural language search query |

**Response:** JSON array of up to 5 company objects matching the `Company` interface.

### `POST /api/enrich`

Company data enrichment via web scraping + Gemini AI analysis.

| Field | Type     | Description                               |
| ----- | -------- | ----------------------------------------- |
| `url` | `string` | Company website URL to scrape and analyze |

**Response:**

```json
{
  "summary": "2-3 sentence company description",
  "keywords": ["keyword1", "keyword2", ...],
  "signals": [{ "type": "Growth", "description": "..." }],
  "timestamp": "2026-02-21T...",
  "source": "Company Name (https://company.com)"
}
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+
- **npm** or **yarn**
- **Google Gemini API Key** ([Get one here](https://aistudio.google.com/apikey))

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/vc-sourcing-app.git
cd vc-sourcing-app

# Install dependencies
npm install

# Create environment file
echo "GEMINI_API_KEY=your_api_key_here" > .env.local

# Start development server
npm run dev
```

The app will be available at **http://localhost:3000**

### Build for Production

```bash
npm run build
npm start
```

---

## Environment Variables

| Variable         | Required              | Description                                        |
| ---------------- | --------------------- | -------------------------------------------------- |
| `GEMINI_API_KEY` | Yes (for AI features) | Google Gemini API key for AI Search and Enrichment |

> **Note:** The app works without an API key — AI Search and Enrichment will use fallback mock data, but all other features (filtering, sorting, saving, lists, export) work fully.

---

## Deployment

The app is deployed on **Vercel** with automatic builds.

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to production
vercel deploy --prod

# Add environment variable
vercel env add GEMINI_API_KEY production
```

**Live URL:** [https://vc-sourcing-app.vercel.app](https://vc-sourcing-app.vercel.app)

---

## Data Model

```typescript
interface Company {
  id: string; // Unique identifier
  name: string; // Company name
  url: string; // Website URL
  description: string; // Short description
  sector: string; // Industry sector (CleanTech, FinTech, etc.)
  stage: string; // Funding stage (Seed, Series A, B, C)
  foundedYear: number; // Year founded
  location: string; // Headquarters location
  logo?: string; // Logo URL (optional)
  fundingTotal?: string; // Total funding raised (e.g., "$2.5M")
  employeeCount?: string; // Employee range (e.g., "10-50")
  contactEmail?: string; // Contact email (optional)
}
```

---

## Screenshots

### Discover Page

The main dashboard with sortable table, AI search, and sector/stage filters.

### Company Profile

Detailed view with AI enrichment, key metrics, notes, and list management.

### Saved & Lists

Organize companies into custom lists with CSV export capability.

---

<p align="center">
  Built with ❤️ using Next.js 16, Gemini AI, and Tailwind CSS
</p>

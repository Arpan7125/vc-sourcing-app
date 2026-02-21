# VC Intelligence Interface + Live Enrichment

A premium VC sourcing interface built with Next.js, Tailwind CSS, and Shadcn UI. Features harmonic-style workflows, company discovery, list management, and live AI enrichment of company data.

## Features

- **Discovery**: Browse and filter companies by sector, stage, and more.
- **Profiles**: Detailed company views with key metrics.
- **Live Enrichment**: Fetch and analyze live website data using AI (simulated or real via API key).
- **Lists & Saved**: Organize potential investments with local persistence.
- **Premium UI**: Clean, responsive, and data-dense interface.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS + Shadcn UI primitives
- **Icons**: Lucide React
- **State**: Zustand + LocalStorage
- **Deployment**: Vercel

## Setup & Running

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run development server**:
   ```bash
   npm run dev
   ```

3. **Open**: [http://localhost:3000](http://localhost:3000)

## API Keys (Optional)

To enable real AI enrichment, add your API key to `.env.local`:

```
GEMINI_API_KEY=your_key_here
# or
OPENAI_API_KEY=your_key_here
```

Without a key, the system uses a robust mock enrichment service for demonstration purposes.

## Deployment

Deploy easily to Vercel:

```bash
vercel
```


import { NextResponse } from 'next/server'
import * as cheerio from 'cheerio'
import { GoogleGenerativeAI } from '@google/generative-ai'

export async function POST(request: Request) {
  try {
    const { url } = await request.json()
    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 })
    }

    // Attempt to scrape the real website
    let scrapedTitle = ""
    let scrapedDescription = ""
    let scrapedKeywords: string[] = []

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 8000)
      
      const pageResponse = await fetch(url, { 
        signal: controller.signal,
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' }
      })
      clearTimeout(timeoutId)
      
      if (pageResponse.ok) {
        const html = await pageResponse.text()
        const $ = cheerio.load(html)
        
        scrapedTitle = $('title').text() || $('meta[property="og:title"]').attr('content') || ""
        scrapedDescription = $('meta[name="description"]').attr('content') || $('meta[property="og:description"]').attr('content') || ""
        
        const keywordsMeta = $('meta[name="keywords"]').attr('content')
        if (keywordsMeta) {
          scrapedKeywords = keywordsMeta.split(',').map(k => k.trim())
        }
      }
    } catch (e) {
      console.error("Scraping error:", e)
      // Continue with mock data if scrape fails
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY

    const mockEnrichment = {
      summary: scrapedDescription || "A leading innovator in their sector, focused on scalable solutions and rapid growth. They have recently expanded their team and are hiring for key engineering roles.",
      keywords: scrapedKeywords.length > 0 ? scrapedKeywords : ["Innovation", "Growth", "Technology", "B2B", "SaaS"],
      signals: [
        { type: "Growth", description: "Recently hired VP of Engineering" },
        { type: "News", description: "Featured in TechCrunch Top Startups" },
      ],
      timestamp: new Date().toISOString(),
      source: scrapedTitle ? `${scrapedTitle} (${url})` : url
    }

    if (!apiKey) {
      return NextResponse.json({
          ...mockEnrichment,
          note: "Enrichment data simulated based on scraped tags (No API Key provided)"
      })
    }

    try {
      const genAI = new GoogleGenerativeAI(apiKey)
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" })

      const prompt = `
      You are an expert VC analyst. I have scraped some data from a company's website (${url}).
      Title: ${scrapedTitle}
      Description: ${scrapedDescription}
      Keywords: ${scrapedKeywords.join(", ")}

      Based on this information (and the URL), generate a JSON object with the following structure:
      {
        "summary": "A 2-3 sentence summary of what the company does and its value proposition.",
        "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
        "signals": [
          { "type": "Traction / News / Hiring / Product", "description": "A relevant signal derived from the data" }
        ]
      }
      If the scraped data is empty or generic, infer based on the company name/URL if possible. Keep signals brief and professional.
      Return ONLY valid JSON without any markdown formatting wrappers.
      `

      const result = await model.generateContent(prompt)
      let text = result.response.text()
      
      // Clean up markdown code blocks if the model still surrounds the JSON
      text = text.replace(/```json/gi, "").replace(/```/g, "").trim()
      
      const aiData = JSON.parse(text)

      return NextResponse.json({
        summary: aiData.summary || mockEnrichment.summary,
        keywords: aiData.keywords || mockEnrichment.keywords,
        signals: aiData.signals || mockEnrichment.signals,
        timestamp: new Date().toISOString(),
        source: scrapedTitle ? `${scrapedTitle} (${url})` : url,
        note: "Data enriched via Gemini AI"
      })
    } catch (llmError) {
      console.error("Gemini API Error:", llmError)
      return NextResponse.json({
        ...mockEnrichment,
        note: "LLM processing failed, using fallback data."
      })
    }
  } catch (error) {
    return NextResponse.json({ error: "Failed to process enrichment request" }, { status: 500 })
  }
}

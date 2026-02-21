import { NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export async function POST(request: Request) {
  try {
    const { query } = await request.json()
    const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY

    // Fallback if no key is provided, returning an error so the UI knows.
    if (!apiKey) {
      return NextResponse.json({ error: "API Key required for dynamic generation" }, { status: 400 })
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" })

    const prompt = `
    You are an expert VC analyst database. 
    The user is searching for: "${query}".
    This could be a list of company names (like "Google, Microsoft") or a description of a location/category (like "Companies near latitude X, longitude Y" or "Companies in Bangalore").
    Generate a JSON array of up to 5 relevant companies matching this query.
    Return ONLY a valid JSON array, without any markdown formatting wrappers like \`\`\`json.
    Each object must exactly match this interface:
    {
      "id": "unique-string-id",
      "name": "Company Name",
      "sector": "Sector Name",
      "stage": "Seed/Series A/Public/etc",
      "location": "City, Country",
      "description": "Short 1 sentence description",
      "url": "https://company.com",
      "fundingTotal": "$XX.XM"
    }
    Make the data as realistic as possible. For known companies like Google, use real rough data. If given location coordinates, infer the nearest tech hub and generate companies there.
    `

    const result = await model.generateContent(prompt)
    let text = result.response.text()
    
    // Extract JSON array using regex in case Gemini adds conversational text
    const match = text.match(/\[[\s\S]*\]/)
    if (!match) {
      console.error("No JSON array found in response:", text)
      throw new Error("Failed to parse JSON array from AI response")
    }
    
    const aiData = JSON.parse(match[0])
    return NextResponse.json(aiData)
  } catch (error: any) {
    console.error("AI Search Error:", error?.message || error)
    return NextResponse.json({ error: "Failed to perform AI search", details: error?.message || String(error) }, { status: 500 })
  }
}

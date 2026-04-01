import { NextRequest, NextResponse } from 'next/server'

interface AnalyzeRequest {
  handle: string
}

export async function POST(request: NextRequest) {
  try {
    const body: AnalyzeRequest = await request.json()
    const { handle } = body

    if (!handle) {
      return NextResponse.json({ error: 'Handle is required' }, { status: 400 })
    }

    // Call the scraper service
    const scraperUrl = process.env.SCRAPER_URL || 'http://localhost:8000'
    const scrapeResponse = await fetch(`${scraperUrl}/scrape`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ handle })
    })

    if (!scrapeResponse.ok) {
      const error = await scrapeResponse.json()
      return NextResponse.json({ error: error.detail || 'Scraping failed' }, { status: scrapeResponse.status })
    }

    const scrapedData = await scrapeResponse.json()

    // Return the scraped data for the frontend to process
    return NextResponse.json({
      creatorBrief: {
        handle: scrapedData.handle,
        followerCount: scrapedData.follower_count,
        platform: 'instagram',
        bio: scrapedData.bio,
        isPrivate: scrapedData.is_private,
        contentThemes: [], // Will be filled by AI
        painPoints: [], // Will be filled by AI
        topHashtags: scrapedData.hashtags,
        sampleCaptions: scrapedData.captions
      },
      rawData: scrapedData
    })
  } catch (error) {
    console.error('Analyze error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

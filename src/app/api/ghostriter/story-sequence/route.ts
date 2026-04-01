import { NextRequest, NextResponse } from 'next/server'
import { GhostriterInput, StoryDay } from '@/lib/types'
import { callAI } from '@/lib/ai'
import { GHOSTRITER_MASTER_PROMPT, STORY_SEQUENCE_PROMPT } from '@/lib/prompts'

export async function POST(request: NextRequest) {
  try {
    const body: GhostriterInput = await request.json()

    // Build the user message with the Story Sequence prompt and data
    const userMessage = `${STORY_SEQUENCE_PROMPT}

PRODUCT BRIEF:
${JSON.stringify(body.productBrief, null, 2)}

CREATOR BRIEF:
- Handle: ${body.creatorBrief.handle}
- Followers: ${body.creatorBrief.followerCount}
- Niche: ${body.creatorBrief.niche || '[NEED_DATA: Niche]'}
- Content Themes: ${body.creatorBrief.contentThemes?.join(', ') || '[NEED_DATA: Content themes]'}
- Top Hashtags: ${body.creatorBrief.topHashtags?.join(', ') || '[NEED_DATA: Hashtags]'}

Creator Tone: ${body.creatorTone}

Generate the 14-Day Story Sequence now. Return JSON array of 14 StoryDay objects.`

    const content = await callAI(GHOSTRITER_MASTER_PROMPT, userMessage, true)

    // Try to parse the response as JSON
    let storyDays: StoryDay[]
    try {
      const parsed = JSON.parse(content)
      storyDays = Array.isArray(parsed) ? parsed : parsed.storyDays || parsed.days || []
    } catch {
      // If parsing fails, return raw content for manual processing
      return NextResponse.json({
        error: 'Failed to parse story sequence',
        rawContent: content
      }, { status: 500 })
    }

    return NextResponse.json({ storyDays })
  } catch (error) {
    console.error('Story sequence error:', error)
    return NextResponse.json({ error: 'Failed to generate story sequence' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { GhostriterInput } from '@/lib/types'
import { callAI } from '@/lib/ai'
import { GHOSTRITER_MASTER_PROMPT, GAME_PLAN_PROMPT } from '@/lib/prompts'

export async function POST(request: NextRequest) {
  try {
    const body: GhostriterInput = await request.json()

    // Build the user message with the Game Plan prompt and data
    const userMessage = `${GAME_PLAN_PROMPT}

PRODUCT BRIEF:
${JSON.stringify(body.productBrief, null, 2)}

CREATOR BRIEF:
- Handle: ${body.creatorBrief.handle}
- Followers: ${body.creatorBrief.followerCount}
- Niche: ${body.creatorBrief.niche || '[NEED_DATA: Niche]'}
- Content Themes: ${body.creatorBrief.contentThemes?.join(', ') || '[NEED_DATA: Content themes]'}
- Pain Points: ${body.creatorBrief.painPoints?.join(', ') || '[NEED_DATA: Pain points]'}

Creator Tone: ${body.creatorTone}

Generate the Monetization Game Plan now.`

    const content = await callAI(GHOSTRITER_MASTER_PROMPT, userMessage)

    return NextResponse.json({
      content,
      summary: content.substring(0, 200) + '...'
    })
  } catch (error) {
    console.error('Game plan error:', error)
    return NextResponse.json({ error: 'Failed to generate game plan' }, { status: 500 })
  }
}

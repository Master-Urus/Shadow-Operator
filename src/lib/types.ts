export interface CreatorBrief {
  handle: string
  followerCount: number
  platform: 'instagram'
  niche: string
  contentThemes: string[]
  painPoints: string[]
  topHashtags: string[]
  sampleCaptions: string[]
}

export interface ProductIdea {
  title: string
  format: 'course' | 'ebook' | 'template' | 'workshop' | 'challenge' | 'vault'
  rationale: string
  estimatedPrice: number
  targetAudience: string
}

export interface ProductBrief {
  title: string
  format: string
  modules: { title: string; lessons: string[] }[]
  targetAudience: string
  pricePoint: number
  creatorHandle: string
  niche: string
}

export interface GhostriterInput {
  creatorBrief: CreatorBrief
  productBrief: ProductBrief
  creatorTone: 'casual' | 'motivational' | 'educational' | 'formal'
  partnershipConfirmed: boolean
}

export interface StoryDay {
  day: number
  phase: 'warmup' | 'value' | 'money'
  title: string
  psychologicalTrigger: string
  visualDescription: string
  textOverlay: string
  voiceoverScript: string
  interactiveElement: string
  cta: string
}

export interface AnalyzeResponse {
  creatorBrief: CreatorBrief
  productIdeas: ProductIdea[]
}

export interface GamePlanOutput {
  content: string
  summary: string
}

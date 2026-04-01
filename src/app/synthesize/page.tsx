'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Instagram, Loader2, Check, ChevronRight, DollarSign, Users, FileText } from 'lucide-react'
import { CreatorBrief, ProductIdea, ProductBrief } from '@/lib/types'
import { ANALYSIS_PROMPT, OUTLINE_PROMPT } from '@/lib/prompts'
import { callAI } from '@/lib/ai'

type Step = 'input' | 'ideas' | 'outline'

const FORMAT_COLORS = {
  course: 'bg-blue-500/20 text-blue-400',
  ebook: 'bg-green-500/20 text-green-400',
  template: 'bg-yellow-500/20 text-yellow-400',
  workshop: 'bg-purple-500/20 text-purple-400',
  challenge: 'bg-orange-500/20 text-orange-400',
  vault: 'bg-pink-500/20 text-pink-400'
}

export default function SynthesizePage() {
  const [step, setStep] = useState<Step>('input')
  const [loading, setLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState('')
  const [error, setError] = useState('')
  
  const [handle, setHandle] = useState('')
  const [manualMode, setManualMode] = useState(false)
  const [manualInput, setManualInput] = useState('')
  
  const [creatorBrief, setCreatorBrief] = useState<CreatorBrief | null>(null)
  const [productIdeas, setProductIdeas] = useState<ProductIdea[]>([])
  const [selectedIdea, setSelectedIdea] = useState<ProductIdea | null>(null)
  const [productBrief, setProductBrief] = useState<ProductBrief | null>(null)

  const analyzeProfile = async () => {
    setLoading(true)
    setError('')
    setLoadingStep('Scraping profile...')

    try {
      // Step 1: Scrape the profile
      const scrapeResponse = await fetch('/api/synthesize/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle: handle || manualInput })
      })

      if (!scrapeResponse.ok) {
        const err = await scrapeResponse.json()
        throw new Error(err.error || 'Failed to scrape profile')
      }

      const scrapeData = await scrapeResponse.json()
      setLoadingStep('Analyzing with AI...')

      // Step 2: Analyze with AI to get product ideas
      const analysisMessage = `
Handle: ${scrapeData.creatorBrief.handle}
Followers: ${scrapeData.creatorBrief.followerCount}
Bio: ${scrapeData.creatorBrief.bio || 'N/A'}
Sample Captions:
${scrapeData.rawData?.captions?.slice(0, 5).map((c: string) => `- ${c}`).join('\n') || 'No captions available'}
Top Hashtags: ${scrapeData.creatorBrief.topHashtags?.join(', ') || 'N/A'}
Top Comments: ${scrapeData.rawData?.top_comments?.slice(0, 5).map((c: string) => `- ${c}`).join('\n') || 'N/A'}
      `

      const analysisResult = await callAI(ANALYSIS_PROMPT, analysisMessage, true)
      const analysis = JSON.parse(analysisResult)

      // Extract hashtags and content themes from captions
      const contentThemes = scrapeData.rawData?.captions?.slice(0, 12) || []
      const painPoints = analysis.painPoints || []

      const brief: CreatorBrief = {
        handle: scrapeData.creatorBrief.handle,
        followerCount: scrapeData.creatorBrief.followerCount,
        platform: 'instagram',
        niche: analysis.niche || 'Unknown',
        contentThemes,
        painPoints,
        topHashtags: scrapeData.creatorBrief.topHashtags || [],
        sampleCaptions: scrapeData.rawData?.captions || []
      }

      setCreatorBrief(brief)
      setProductIdeas(analysis.productIdeas || [])
      setStep('ideas')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
      setLoadingStep('')
    }
  }

  const generateOutline = async (idea: ProductIdea) => {
    setLoading(true)
    setLoadingStep('Generating product outline...')
    setSelectedIdea(idea)

    try {
      const outlineMessage = `
Creator: ${creatorBrief?.handle}
Niche: ${creatorBrief?.niche || 'Unknown'}
Followers: ${creatorBrief?.followerCount || 0}

Selected Product Idea:
- Title: ${idea.title}
- Format: ${idea.format}
- Rationale: ${idea.rationale}
- Target Audience: ${idea.targetAudience}
- Estimated Price: $${idea.estimatedPrice}

Value Equation Analysis:
Intent Gap: ${creatorBrief?.painPoints?.join(', ') || 'Audience needs'}
      `

      const outlineResult = await callAI(OUTLINE_PROMPT, outlineMessage, true)
      const outline = JSON.parse(outlineResult)

      const brief: ProductBrief = {
        title: outline.title || idea.title,
        format: outline.format || idea.format,
        modules: outline.modules || [],
        targetAudience: outline.targetAudience || idea.targetAudience,
        pricePoint: outline.pricePoint || idea.estimatedPrice,
        creatorHandle: creatorBrief?.handle || '',
        niche: creatorBrief?.niche || ''
      }

      setProductBrief(brief)
      setStep('outline')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate outline')
    } finally {
      setLoading(false)
      setLoadingStep('')
    }
  }

  const sendToGhostriter = () => {
    if (creatorBrief && productBrief) {
      const data = { creatorBrief, productBrief }
      localStorage.setItem('ghostriterData', JSON.stringify(data))
      window.location.href = '/ghostriter'
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-800">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
              <Instagram className="w-4 h-4 text-purple-400" />
            </div>
            <span className="font-semibold text-white">Synthesize AI</span>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-4 mb-12">
          {(['input', 'ideas', 'outline'] as const).map((s, i) => (
            <div key={s} className="flex items-center gap-4">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${
                step === s ? 'bg-purple-500/20 text-purple-400' :
                (s === 'input' && step !== 'input') || (s === 'ideas' && step === 'outline') ? 'text-green-400' :
                'bg-zinc-900 text-zinc-500'
              }`}>
                {step !== s && (s === 'input' && step !== 'input' || s === 'ideas' && step === 'outline') ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <span className="w-5 h-5 rounded-full bg-current/20 flex items-center justify-center text-xs">
                    {i + 1}
                  </span>
                )}
                <span className="text-sm font-medium capitalize">{s}</span>
              </div>
              {i < 2 && <ChevronRight className="w-4 h-4 text-zinc-600" />}
            </div>
          ))}
        </div>

        {/* Step 1: Input */}
        {step === 'input' && (
          <div className="card max-w-xl mx-auto">
            <h1 className="text-2xl font-bold text-white mb-2">Paste Instagram URL</h1>
            <p className="text-zinc-400 mb-6">Enter a profile URL or @handle to analyze</p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-2">Instagram URL or @handle</label>
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="https://instagram.com/username or @username"
                  className="input-field"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="manualMode"
                  checked={manualMode}
                  onChange={(e) => setManualMode(e.target.checked)}
                  className="w-4 h-4 rounded border-zinc-700"
                />
                <label htmlFor="manualMode" className="text-sm text-zinc-400">
                  Use manual input fallback (if scraping fails)
                </label>
              </div>

              {manualMode && (
                <div>
                  <label className="block text-sm text-zinc-400 mb-2">Manual creator data</label>
                  <textarea
                    value={manualInput}
                    onChange={(e) => setManualInput(e.target.value)}
                    placeholder="Paste bio, captions, and other info..."
                    rows={6}
                    className="input-field resize-none"
                  />
                </div>
              )}

              {error && (
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {error}
                </div>
              )}

              <button
                onClick={analyzeProfile}
                disabled={loading || (!handle && !manualInput)}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {loadingStep}
                  </>
                ) : (
                  <>
                    <Instagram className="w-5 h-5" />
                    Analyze Profile
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Product Ideas */}
        {step === 'ideas' && productIdeas.length > 0 && (
          <div>
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-white mb-2">Product Opportunities</h1>
              <p className="text-zinc-400">
                Found {productIdeas.length} potential products for @{creatorBrief?.handle}
              </p>
            </div>

            <div className="space-y-4">
              {productIdeas.map((idea, i) => (
                <div key={i} className="card">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-2">{idea.title}</h3>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${FORMAT_COLORS[idea.format]}`}>
                        {idea.format}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-green-400">
                      <DollarSign className="w-5 h-5" />
                      <span className="font-bold">{idea.estimatedPrice}</span>
                    </div>
                  </div>
                  
                  <p className="text-zinc-400 mb-4">{idea.rationale}</p>
                  
                  <div className="flex items-center gap-2 text-sm text-zinc-500 mb-4">
                    <Users className="w-4 h-4" />
                    <span>{idea.targetAudience}</span>
                  </div>

                  <button
                    onClick={() => generateOutline(idea)}
                    disabled={loading}
                    className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading && selectedIdea === idea ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        Generate Full Outline
                        <ChevronRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Product Outline */}
        {step === 'outline' && productBrief && (
          <div>
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-white mb-2">Product Brief Complete</h1>
              <p className="text-zinc-400">
                {productBrief.title} — ${productBrief.pricePoint}
              </p>
            </div>

            <div className="card mb-6">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-purple-400" />
                <span className="text-sm text-zinc-400 uppercase tracking-wide">Product Outline</span>
              </div>

              <div className="space-y-6">
                {productBrief.modules.map((module, i) => (
                  <div key={i}>
                    <h3 className="text-lg font-bold text-white mb-3">
                      {i === 0 && <span className="text-purple-400 mr-2">★</span>}
                      {module.title}
                    </h3>
                    <ul className="space-y-2 ml-4">
                      {module.lessons.map((lesson, j) => (
                        <li key={j} className="flex items-start gap-2 text-zinc-300">
                          <span className="text-purple-400 mt-1">•</span>
                          {lesson}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setStep('ideas')}
                className="btn-secondary flex-1"
              >
                Choose Different Product
              </button>
              <button
                onClick={sendToGhostriter}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                Send to Ghostriter OS
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

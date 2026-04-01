'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Ghost, Loader2, Copy, Download, Check, Play, Calendar, MessageSquare, Eye, Zap } from 'lucide-react'
import { CreatorBrief, ProductBrief, GhostriterInput, StoryDay } from '@/lib/types'

type Stage = 'pre' | 'post'

const PHASE_COLORS = {
  warmup: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  value: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  money: 'bg-pink-500/20 text-pink-400 border-pink-500/30'
}

const TONE_OPTIONS = [
  { value: 'casual', label: 'Casual', description: 'Conversational, friendly' },
  { value: 'motivational', label: 'Motivational', description: 'Energizing, inspiring' },
  { value: 'educational', label: 'Educational', description: 'Instructive, clear' },
  { value: 'formal', label: 'Formal', description: 'Professional, authoritative' }
]

export default function GhostriterPage() {
  const [stage, setStage] = useState<Stage>('pre')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  
  const [creatorBrief, setCreatorBrief] = useState<CreatorBrief | null>(null)
  const [productBrief, setProductBrief] = useState<ProductBrief | null>(null)
  const [creatorTone, setCreatorTone] = useState<'casual' | 'motivational' | 'educational' | 'formal'>('casual')
  
  const [gamePlan, setGamePlan] = useState('')
  const [storyDays, setStoryDays] = useState<StoryDay[]>([])

  // Load data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('ghostriterData')
    if (savedData) {
      try {
        const data = JSON.parse(savedData)
        setCreatorBrief(data.creatorBrief)
        setProductBrief(data.productBrief)
      } catch {
        // Invalid data, ignore
      }
    }
  }, [])

  const generateGamePlan = async () => {
    if (!creatorBrief || !productBrief) return
    
    setLoading(true)
    setError('')

    try {
      const input: GhostriterInput = {
        creatorBrief,
        productBrief,
        creatorTone,
        partnershipConfirmed: false
      }

      const response = await fetch('/api/ghostriter/game-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input)
      })

      if (!response.ok) {
        throw new Error('Failed to generate game plan')
      }

      const data = await response.json()
      setGamePlan(data.content)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const confirmPartnership = () => {
    setStage('post')
    localStorage.setItem('partnershipConfirmed', 'true')
  }

  const generateStorySequence = async () => {
    if (!creatorBrief || !productBrief) return
    
    setLoading(true)
    setError('')

    try {
      const input: GhostriterInput = {
        creatorBrief,
        productBrief,
        creatorTone,
        partnershipConfirmed: true
      }

      const response = await fetch('/api/ghostriter/story-sequence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input)
      })

      if (!response.ok) {
        throw new Error('Failed to generate story sequence')
      }

      const data = await response.json()
      setStoryDays(data.storyDays || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    if (gamePlan) {
      navigator.clipboard.writeText(gamePlan)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const downloadGamePlan = () => {
    const blob = new Blob([gamePlan], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `game-plan-${productBrief?.title || 'untitled'}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const downloadStorySequence = () => {
    const content = storyDays.map(day => `
## Day ${day.day} - ${day.title}
**Phase:** ${day.phase}
**Psychological Trigger:** ${day.psychologicalTrigger}

### Visual
${day.visualDescription}

### Text Overlay
${day.textOverlay}

### Voiceover
${day.voiceoverScript}

### Interactive Element
${day.interactiveElement}

### CTA
${day.cta}
`).join('\n---\n')

    const blob = new Blob([content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `story-sequence-${productBrief?.title || 'untitled'}.md`
    a.click()
    URL.revokeObjectURL(url)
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
            <div className="w-8 h-8 rounded-lg bg-pink-500/20 flex items-center justify-center">
              <Ghost className="w-4 h-4 text-pink-400" />
            </div>
            <span className="font-semibold text-white">Ghostriter OS</span>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* No Data Warning */}
        {!creatorBrief && !productBrief && (
          <div className="card text-center py-16">
            <Ghost className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">No Product Brief Found</h2>
            <p className="text-zinc-400 mb-6">
              Run Synthesize AI first to generate a product brief, or the data will need to be entered manually.
            </p>
            <Link href="/synthesize" className="btn-primary inline-flex items-center gap-2">
              <Play className="w-5 h-5" />
              Go to Synthesize AI
            </Link>
          </div>
        )}

        {/* Stage 1: Pre-Partnership */}
        {stage === 'pre' && creatorBrief && productBrief && (
          <div>
            {/* Product Summary */}
            <div className="card mb-8">
              <h3 className="text-sm text-zinc-400 uppercase tracking-wide mb-2">Product Brief Summary</h3>
              <h2 className="text-2xl font-bold text-white mb-1">{productBrief.title}</h2>
              <p className="text-zinc-400">${productBrief.pricePoint} · {productBrief.format}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {productBrief.modules.map((m, i) => (
                  <span key={i} className="px-3 py-1 rounded-full bg-zinc-800 text-zinc-300 text-sm">
                    {m.title}
                  </span>
                ))}
              </div>
            </div>

            {/* Tone Selector */}
            <div className="card mb-8">
              <h3 className="text-sm text-zinc-400 uppercase tracking-wide mb-4">Creator Tone</h3>
              <div className="grid grid-cols-2 gap-3">
                {TONE_OPTIONS.map(tone => (
                  <button
                    key={tone.value}
                    onClick={() => setCreatorTone(tone.value as typeof creatorTone)}
                    className={`p-4 rounded-lg border text-left transition-colors ${
                      creatorTone === tone.value
                        ? 'border-pink-500 bg-pink-500/10 text-white'
                        : 'border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-zinc-600'
                    }`}
                  >
                    <div className="font-medium">{tone.label}</div>
                    <div className="text-sm opacity-70">{tone.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Game Plan */}
            {!gamePlan ? (
              <button
                onClick={generateGamePlan}
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating Game Plan...
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5" />
                    Generate Monetization Game Plan
                  </>
                )}
              </button>
            ) : (
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white">Monetization Game Plan</h3>
                  <div className="flex gap-2">
                    <button
                      onClick={copyToClipboard}
                      className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 transition-colors"
                    >
                      {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
                    </button>
                    <button
                      onClick={downloadGamePlan}
                      className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 transition-colors"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div className="prose prose-invert prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap text-zinc-300 text-sm font-mono bg-zinc-950 p-4 rounded-lg overflow-x-auto">
                    {gamePlan}
                  </pre>
                </div>

                <div className="mt-6 pt-6 border-t border-zinc-800">
                  <p className="text-zinc-400 mb-4">
                    Use this document for outreach to the creator. When partnership is confirmed, 
                    click below to unlock the 14-day story sequence.
                  </p>
                  <button
                    onClick={confirmPartnership}
                    className="btn-primary w-full"
                  >
                    Partnership Confirmed — Unlock Story Sequence
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Stage 2: Post-Partnership */}
        {stage === 'post' && creatorBrief && productBrief && (
          <div>
            <div className="card mb-8 border-pink-500/30">
              <div className="flex items-center gap-2 text-pink-400 mb-2">
                <Check className="w-5 h-5" />
                <span className="text-sm font-medium uppercase tracking-wide">Partnership Confirmed</span>
              </div>
              <h2 className="text-2xl font-bold text-white">Generate Your Story Sequence</h2>
              <p className="text-zinc-400 mt-2">
                14 days of Instagram stories ready to deploy
              </p>
            </div>

            {!storyDays.length ? (
              <button
                onClick={generateStorySequence}
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating 14-Day Sequence...
                  </>
                ) : (
                  <>
                    <Calendar className="w-5 h-5" />
                    Generate 14-Day Story Sequence
                  </>
                )}
              </button>
            ) : (
              <div>
                {/* Story Days */}
                <div className="space-y-4 mb-8">
                  {storyDays.map((day) => (
                    <div key={day.day} className="card">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <span className={`inline-block px-2 py-1 rounded text-xs font-medium border mb-2 ${PHASE_COLORS[day.phase]}`}>
                            {day.phase.toUpperCase()}
                          </span>
                          <h3 className="text-lg font-bold text-white">
                            Day {day.day}: {day.title}
                          </h3>
                        </div>
                      </div>

                      <p className="text-sm text-pink-400 mb-4">
                        <span className="font-medium">Trigger:</span> {day.psychologicalTrigger}
                      </p>

                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="flex items-center gap-2 text-zinc-400 mb-2">
                            <Eye className="w-4 h-4" />
                            <span className="font-medium">Visual</span>
                          </div>
                          <p className="text-zinc-300">{day.visualDescription}</p>
                        </div>

                        <div>
                          <div className="flex items-center gap-2 text-zinc-400 mb-2">
                            <MessageSquare className="w-4 h-4" />
                            <span className="font-medium">Text Overlay</span>
                          </div>
                          <p className="text-white font-medium">{day.textOverlay}</p>
                        </div>

                        <div className="md:col-span-2">
                          <div className="flex items-center gap-2 text-zinc-400 mb-2">
                            <Play className="w-4 h-4" />
                            <span className="font-medium">Voiceover Script</span>
                          </div>
                          <p className="text-zinc-300 italic">"{day.voiceoverScript}"</p>
                        </div>

                        <div>
                          <div className="text-zinc-400 mb-1 text-sm">
                            <span className="font-medium">Interactive Element</span>
                          </div>
                          <p className="text-zinc-300 text-sm">{day.interactiveElement}</p>
                        </div>

                        <div>
                          <div className="text-zinc-400 mb-1 text-sm">
                            <span className="font-medium">CTA</span>
                          </div>
                          <p className="text-green-400 text-sm font-medium">{day.cta}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Download */}
                <div className="flex gap-4">
                  <button
                    onClick={() => setStage('pre')}
                    className="btn-secondary flex-1"
                  >
                    Back to Game Plan
                  </button>
                  <button
                    onClick={downloadStorySequence}
                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    <Download className="w-5 h-5" />
                    Download Full Sequence
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}
      </div>
    </main>
  )
}

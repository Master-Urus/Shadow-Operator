'use client'

import Link from 'next/link'
import { Brain, Ghost, Zap, Users, Target, Sparkles } from 'lucide-react'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Ghost className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">Shadow Operator</span>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900 border border-zinc-800 mb-8">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <span className="text-sm text-zinc-400">AI-Powered Creator Intelligence</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
          One URL In.<br />
          <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Full Shadow Package
          </span> Out.
        </h1>
        <p className="text-xl text-zinc-400 max-w-2xl mx-auto">
          Transform any Instagram profile into a complete digital product strategy with 
          AI-powered analysis and launch-ready content.
        </p>
      </section>

      {/* Tool Cards */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Synthesize AI */}
          <div className="card group hover:border-purple-500/50 transition-colors">
            <div className="w-14 h-14 rounded-xl bg-purple-500/20 flex items-center justify-center mb-6">
              <Brain className="w-7 h-7 text-purple-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Synthesize AI</h2>
            <p className="text-zinc-400 mb-6">
              Paste any Instagram URL. Get a complete digital product idea with 
              full outline, modules, and pricing strategy.
            </p>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center gap-3 text-zinc-300">
                <Users className="w-5 h-5 text-purple-400" />
                Audience analysis
              </li>
              <li className="flex items-center gap-3 text-zinc-300">
                <Target className="w-5 h-5 text-purple-400" />
                Product opportunity identification
              </li>
              <li className="flex items-center gap-3 text-zinc-300">
                <Zap className="w-5 h-5 text-purple-400" />
                Complete product outline
              </li>
            </ul>
            <Link 
              href="/synthesize"
              className="btn-primary w-full text-center block"
            >
              Open Synthesize AI
            </Link>
          </div>

          {/* Ghostriter OS */}
          <div className="card group hover:border-pink-500/50 transition-colors">
            <div className="w-14 h-14 rounded-xl bg-pink-500/20 flex items-center justify-center mb-6">
              <Ghost className="w-7 h-7 text-pink-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Ghostriter OS</h2>
            <p className="text-zinc-400 mb-6">
              Take your product outline and generate a monetization pitch doc 
              plus a complete 14-day Instagram story launch sequence.
            </p>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center gap-3 text-zinc-300">
                <Sparkles className="w-5 h-5 text-pink-400" />
                Monetization game plan
              </li>
              <li className="flex items-center gap-3 text-zinc-300">
                <Target className="w-5 h-5 text-pink-400" />
                Partnership outreach doc
              </li>
              <li className="flex items-center gap-3 text-zinc-300">
                <Zap className="w-5 h-5 text-pink-400" />
                14-day story sequence
              </li>
            </ul>
            <Link 
              href="/ghostriter"
              className="btn-secondary w-full text-center block"
            >
              Open Ghostriter OS
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800">
        <div className="max-w-6xl mx-auto px-6 py-8 text-center text-zinc-500 text-sm">
          Shadow Operator v1.0 — Powered by Ollama + Qwen3
        </div>
      </footer>
    </main>
  )
}

'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent, AIAgentResponse } from '@/lib/aiAgent'
import {
  HiHome,
  HiFolder,
  HiArrowLeft,
  HiPlus,
  HiMinus,
  HiTrash,
  HiPencil,
  HiDocumentArrowDown,
  HiSparkles,
  HiChevronLeft,
  HiChevronRight,
  HiMagnifyingGlass,
  HiArrowPath,
  HiDocumentDuplicate,
  HiPresentationChartBar,
  HiBars3,
  HiLink,
  HiCommandLine,
} from 'react-icons/hi2'

// ── Agent IDs ──
const DECK_MANAGER_ID = '699c17c4ac9e6df688570de0'
const SLIDE_EDITOR_ID = '699c17c58ca8878c8320d542'

// ── Types ──
interface Slide {
  slide_number: number
  title: string
  content: string[]
  speaker_notes: string
  layout: string
}

interface Deck {
  id: string
  title: string
  theme: string
  total_slides: number
  slides: Slide[]
  created_at: string
  pdfUrl?: string
}

type ViewType = 'prompt' | 'editor' | 'history'

const THEMES = ['Corporate', 'Creative', 'Minimal', 'Data-Driven', 'Storytelling']

// ── Sample data ──
const SAMPLE_DECKS: Deck[] = [
  {
    id: 'sample-1',
    title: 'Q4 Revenue Strategy',
    theme: 'Corporate',
    total_slides: 6,
    slides: [
      { slide_number: 1, title: 'Q4 Revenue Strategy', content: ['Overview of growth targets', 'Key market segments', 'Revenue projections for Q4 2025'], speaker_notes: 'Welcome everyone to the Q4 strategy presentation. Today we will cover our growth targets and key market segments.', layout: 'title' },
      { slide_number: 2, title: 'Market Analysis', content: ['Market size grew 15% YoY', 'Three emerging segments identified', 'Competitive landscape shifting toward SaaS'], speaker_notes: 'Our market analysis shows strong growth trends across all segments.', layout: 'content' },
      { slide_number: 3, title: 'Growth Targets', content: ['Revenue target: $12M', 'New customer acquisition: 200+', 'Retention rate goal: 95%'], speaker_notes: 'These targets are ambitious but achievable based on our pipeline.', layout: 'content' },
      { slide_number: 4, title: 'Go-to-Market Plan', content: ['Launch partner program in October', 'Expand to APAC markets', 'Invest in content marketing engine'], speaker_notes: 'Our GTM plan focuses on partnerships and geographic expansion.', layout: 'content' },
      { slide_number: 5, title: 'Resource Allocation', content: ['Engineering: 40% of budget', 'Sales & Marketing: 35%', 'Operations: 25%'], speaker_notes: 'Budget allocation reflects our growth priorities.', layout: 'two-column' },
      { slide_number: 6, title: 'Next Steps', content: ['Finalize partner agreements by Oct 15', 'Hire 5 SDRs for APAC', 'Monthly review cadence starting Nov 1'], speaker_notes: 'Let us discuss questions and next steps.', layout: 'closing' },
    ],
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'sample-2',
    title: 'Product Design Workshop',
    theme: 'Creative',
    total_slides: 5,
    slides: [
      { slide_number: 1, title: 'Product Design Workshop', content: ['Building user-centric products', 'Interactive session agenda'], speaker_notes: 'Welcome to our design workshop.', layout: 'title' },
      { slide_number: 2, title: 'Design Thinking Process', content: ['Empathize with users', 'Define the problem', 'Ideate solutions', 'Prototype and test'], speaker_notes: 'We follow the Stanford d.school framework.', layout: 'content' },
      { slide_number: 3, title: 'User Research Findings', content: ['Interviewed 50 users', 'Top pain point: onboarding complexity', 'Users want guided workflows'], speaker_notes: 'Research reveals clear patterns in user frustration.', layout: 'content' },
      { slide_number: 4, title: 'Proposed Solutions', content: ['Interactive onboarding wizard', 'Contextual help tooltips', 'Progressive disclosure pattern'], speaker_notes: 'These solutions address the top user complaints.', layout: 'content' },
      { slide_number: 5, title: 'Workshop Activity', content: ['Break into groups of 4', 'Sketch wireframes for onboarding', 'Present in 15 minutes'], speaker_notes: 'Let us get started with the hands-on activity.', layout: 'closing' },
    ],
    created_at: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 'sample-3',
    title: 'AI Trends 2025',
    theme: 'Data-Driven',
    total_slides: 4,
    slides: [
      { slide_number: 1, title: 'AI Trends 2025', content: ['The year of practical AI', 'From hype to implementation'], speaker_notes: 'AI has moved past the hype cycle.', layout: 'title' },
      { slide_number: 2, title: 'Key Statistics', content: ['78% of enterprises adopting AI', 'AI market worth $190B', 'Generative AI grew 340% in 2024'], speaker_notes: 'The numbers show massive adoption.', layout: 'data' },
      { slide_number: 3, title: 'Top Trends', content: ['Agentic AI systems', 'Multimodal models', 'On-device AI inference', 'AI governance frameworks'], speaker_notes: 'These trends shape enterprise strategy.', layout: 'content' },
      { slide_number: 4, title: 'What This Means', content: ['Invest in AI infrastructure', 'Build internal AI literacy', 'Establish ethical guidelines'], speaker_notes: 'Action items for leadership teams.', layout: 'closing' },
    ],
    created_at: new Date(Date.now() - 259200000).toISOString(),
  },
]

// ── Error Boundary ──
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] rounded-xl text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ── Helpers ──
function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return ''
  }
}

// ── Sidebar ──
function Sidebar({
  view,
  setView,
  sidebarOpen,
  setSidebarOpen,
}: {
  view: ViewType
  setView: (v: ViewType) => void
  sidebarOpen: boolean
  setSidebarOpen: (v: boolean) => void
}) {
  return (
    <div
      className={`flex flex-col h-full bg-[hsl(var(--sidebar-background))] border-r border-[hsl(var(--sidebar-border))] transition-all duration-300 ${sidebarOpen ? 'w-56' : 'w-16'}`}
    >
      <div className="flex items-center justify-between p-4">
        {sidebarOpen && (
          <h1 className="text-xl font-bold font-serif tracking-tight text-foreground">
            Orbit
          </h1>
        )}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg hover:bg-[hsl(var(--sidebar-accent))] text-muted-foreground hover:text-foreground transition-colors"
        >
          {sidebarOpen ? <HiChevronLeft className="w-4 h-4" /> : <HiBars3 className="w-5 h-5" />}
        </button>
      </div>

      <nav className="flex-1 px-2 space-y-1 mt-4">
        <button
          onClick={() => setView('prompt')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${view === 'prompt' ? 'bg-[hsl(var(--sidebar-primary))] text-[hsl(var(--sidebar-primary-foreground))]' : 'text-muted-foreground hover:bg-[hsl(var(--sidebar-accent))] hover:text-foreground'}`}
        >
          <HiHome className="w-5 h-5 flex-shrink-0" />
          {sidebarOpen && <span>Home</span>}
        </button>
        <button
          onClick={() => setView('history')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${view === 'history' ? 'bg-[hsl(var(--sidebar-primary))] text-[hsl(var(--sidebar-primary-foreground))]' : 'text-muted-foreground hover:bg-[hsl(var(--sidebar-accent))] hover:text-foreground'}`}
        >
          <HiFolder className="w-5 h-5 flex-shrink-0" />
          {sidebarOpen && <span>My Decks</span>}
        </button>
      </nav>

      {sidebarOpen && (
        <div className="p-4 border-t border-[hsl(var(--sidebar-border))]">
          <p className="text-[10px] text-muted-foreground tracking-wide uppercase">AI-Powered Deck Generator</p>
        </div>
      )}
    </div>
  )
}

// ── Slide Thumbnail ──
function SlideThumbnail({
  slide,
  index,
  isActive,
  onSelect,
  onDelete,
  onDragStart,
  onDragOver,
  onDrop,
  totalSlides,
}: {
  slide: Slide
  index: number
  isActive: boolean
  onSelect: () => void
  onDelete: () => void
  onDragStart: () => void
  onDragOver: (e: React.DragEvent) => void
  onDrop: () => void
  totalSlides: number
}) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative group cursor-pointer rounded-xl border-2 p-3 transition-all duration-200 ${isActive ? 'border-[hsl(var(--accent))] bg-[hsl(var(--secondary))] shadow-md shadow-[hsl(var(--accent))]/10' : 'border-[hsl(var(--border))] bg-[hsl(var(--card))] hover:border-[hsl(var(--muted-foreground))]/30'}`}
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[10px] font-semibold text-muted-foreground">
          {slide?.slide_number ?? index + 1}
        </span>
        {hovered && totalSlides > 1 && (
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="p-0.5 rounded hover:bg-[hsl(var(--destructive))] hover:text-[hsl(var(--destructive-foreground))] text-muted-foreground transition-colors"
          >
            <HiTrash className="w-3 h-3" />
          </button>
        )}
      </div>
      <p className="text-xs font-medium text-foreground truncate leading-tight">
        {slide?.title ?? 'Untitled Slide'}
      </p>
      <p className="text-[10px] text-muted-foreground mt-1 truncate">
        {Array.isArray(slide?.content) ? `${slide.content.length} bullet${slide.content.length !== 1 ? 's' : ''}` : 'No content'}
      </p>
    </div>
  )
}

// ── Slide Preview ──
function SlidePreview({
  slide,
  onUpdateSlide,
}: {
  slide: Slide | null
  onUpdateSlide: (updated: Slide) => void
}) {
  const [editingTitle, setEditingTitle] = useState(false)
  const [editingBullet, setEditingBullet] = useState<number | null>(null)
  const [tempTitle, setTempTitle] = useState('')
  const [tempBullet, setTempBullet] = useState('')

  if (!slide) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Select a slide to preview</p>
      </div>
    )
  }

  const handleTitleEdit = () => {
    setTempTitle(slide.title ?? '')
    setEditingTitle(true)
  }

  const handleTitleSave = () => {
    onUpdateSlide({ ...slide, title: tempTitle })
    setEditingTitle(false)
  }

  const handleBulletEdit = (idx: number) => {
    const bullets = Array.isArray(slide.content) ? slide.content : []
    setTempBullet(bullets[idx] ?? '')
    setEditingBullet(idx)
  }

  const handleBulletSave = () => {
    if (editingBullet === null) return
    const newContent = Array.isArray(slide.content) ? [...slide.content] : []
    newContent[editingBullet] = tempBullet
    onUpdateSlide({ ...slide, content: newContent })
    setEditingBullet(null)
  }

  const bullets = Array.isArray(slide.content) ? slide.content : []

  return (
    <div className="flex-1 flex flex-col">
      {/* Layout badge */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs text-muted-foreground">
          Slide {slide.slide_number ?? ''}
        </span>
        {slide.layout && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[hsl(var(--muted))] text-muted-foreground uppercase tracking-wider font-medium">
            {slide.layout}
          </span>
        )}
      </div>

      {/* Slide card */}
      <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-8 shadow-lg flex-1 flex flex-col">
        {/* Title */}
        <div className="mb-6 group">
          {editingTitle ? (
            <input
              type="text"
              value={tempTitle}
              onChange={(e) => setTempTitle(e.target.value)}
              onBlur={handleTitleSave}
              onKeyDown={(e) => { if (e.key === 'Enter') handleTitleSave(); }}
              autoFocus
              className="w-full text-2xl font-bold tracking-tight bg-transparent border-b-2 border-[hsl(var(--accent))] outline-none text-foreground pb-1"
            />
          ) : (
            <h2
              onClick={handleTitleEdit}
              className="text-2xl font-bold tracking-tight text-foreground cursor-pointer hover:text-[hsl(var(--accent))] transition-colors group-hover:underline decoration-[hsl(var(--accent))]/30 underline-offset-4"
            >
              {slide.title ?? 'Untitled'}
              <HiPencil className="inline-block w-4 h-4 ml-2 opacity-0 group-hover:opacity-50 transition-opacity" />
            </h2>
          )}
        </div>

        {/* Bullets */}
        <ul className="space-y-3 flex-1">
          {bullets.map((bullet, idx) => (
            <li key={idx} className="group flex items-start gap-3">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[hsl(var(--accent))] flex-shrink-0" />
              {editingBullet === idx ? (
                <input
                  type="text"
                  value={tempBullet}
                  onChange={(e) => setTempBullet(e.target.value)}
                  onBlur={handleBulletSave}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleBulletSave(); }}
                  autoFocus
                  className="flex-1 bg-transparent border-b border-[hsl(var(--accent))] outline-none text-foreground text-sm leading-relaxed pb-0.5"
                />
              ) : (
                <span
                  onClick={() => handleBulletEdit(idx)}
                  className="flex-1 text-sm text-foreground/90 leading-relaxed cursor-pointer hover:text-foreground transition-colors"
                >
                  {bullet}
                  <HiPencil className="inline-block w-3 h-3 ml-1.5 opacity-0 group-hover:opacity-40 transition-opacity" />
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

// ── Right Panel (Speaker Notes + AI Rewrite) ──
function RightPanel({
  slide,
  currentDeck,
  rewriteFeedback,
  setRewriteFeedback,
  onRewrite,
  rewriting,
  onUpdateSlide,
  rewriteStatus,
}: {
  slide: Slide | null
  currentDeck: Deck | null
  rewriteFeedback: string
  setRewriteFeedback: (v: string) => void
  onRewrite: () => void
  rewriting: boolean
  onUpdateSlide: (s: Slide) => void
  rewriteStatus: string
}) {
  const [notesOpen, setNotesOpen] = useState(true)
  const [tempNotes, setTempNotes] = useState('')
  const [editingNotes, setEditingNotes] = useState(false)

  useEffect(() => {
    setTempNotes(slide?.speaker_notes ?? '')
    setEditingNotes(false)
  }, [slide?.slide_number, slide?.speaker_notes])

  if (!slide) return null

  const handleNotesSave = () => {
    if (slide) {
      onUpdateSlide({ ...slide, speaker_notes: tempNotes })
    }
    setEditingNotes(false)
  }

  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto">
      {/* Speaker Notes */}
      <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
        <button
          onClick={() => setNotesOpen(!notesOpen)}
          className="w-full flex items-center justify-between p-4 text-sm font-semibold text-foreground hover:bg-[hsl(var(--secondary))] transition-colors"
        >
          <span>Speaker Notes</span>
          {notesOpen ? <HiChevronLeft className="w-4 h-4 rotate-90" /> : <HiChevronRight className="w-4 h-4 -rotate-90" />}
        </button>
        {notesOpen && (
          <div className="px-4 pb-4">
            {editingNotes ? (
              <textarea
                value={tempNotes}
                onChange={(e) => setTempNotes(e.target.value)}
                onBlur={handleNotesSave}
                rows={5}
                autoFocus
                className="w-full bg-[hsl(var(--input))] border border-[hsl(var(--border))] rounded-lg p-3 text-xs text-foreground/80 leading-relaxed resize-none outline-none focus:border-[hsl(var(--accent))] transition-colors"
              />
            ) : (
              <p
                onClick={() => {
                  setTempNotes(slide?.speaker_notes ?? '')
                  setEditingNotes(true)
                }}
                className="text-xs text-muted-foreground leading-relaxed cursor-pointer hover:text-foreground transition-colors min-h-[60px]"
              >
                {slide?.speaker_notes || 'Click to add speaker notes...'}
              </p>
            )}
          </div>
        )}
      </div>

      {/* AI Rewrite */}
      <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <HiSparkles className="w-4 h-4 text-[hsl(var(--accent))]" />
          <h3 className="text-sm font-semibold text-foreground">AI Rewrite</h3>
        </div>
        <textarea
          value={rewriteFeedback}
          onChange={(e) => setRewriteFeedback(e.target.value)}
          placeholder="e.g. Make this more concise, add statistics, change tone..."
          rows={3}
          disabled={rewriting}
          className="w-full bg-[hsl(var(--input))] border border-[hsl(var(--border))] rounded-lg p-3 text-sm text-foreground placeholder:text-muted-foreground resize-none outline-none focus:border-[hsl(var(--accent))] transition-colors mb-3"
        />
        <button
          onClick={onRewrite}
          disabled={rewriting || !rewriteFeedback.trim()}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {rewriting ? (
            <>
              <HiArrowPath className="w-4 h-4 animate-spin" />
              <span>Rewriting...</span>
            </>
          ) : (
            <>
              <HiSparkles className="w-4 h-4" />
              <span>Rewrite Slide</span>
            </>
          )}
        </button>
        {rewriteStatus && (
          <p className={`mt-2 text-xs ${rewriteStatus.includes('Error') || rewriteStatus.includes('failed') ? 'text-[hsl(var(--destructive))]' : 'text-[hsl(var(--accent))]'}`}>
            {rewriteStatus}
          </p>
        )}
      </div>

      {/* Agent Info */}
      <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4 mt-auto">
        <h4 className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">Powered by</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${rewriting ? 'bg-[hsl(var(--accent))] animate-pulse' : 'bg-muted-foreground/40'}`} />
            <span className="text-[11px] text-muted-foreground">Slide Editor Agent</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full flex-shrink-0 bg-muted-foreground/40" />
            <span className="text-[11px] text-muted-foreground">Deck Generation Manager</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Input Mode Type ──
type InputMode = 'prompt' | 'url'

// ── Prompt Screen ──
function PromptScreen({
  prompt,
  setPrompt,
  selectedTheme,
  setSelectedTheme,
  slideCount,
  setSlideCount,
  onGenerate,
  generating,
  genStatus,
  decks,
  setCurrentDeck,
  setSelectedSlideIndex,
  setView,
  sampleMode,
  inputMode,
  setInputMode,
  deckUrl,
  setDeckUrl,
}: {
  prompt: string
  setPrompt: (v: string) => void
  selectedTheme: string
  setSelectedTheme: (v: string) => void
  slideCount: number | null
  setSlideCount: (v: number | null) => void
  onGenerate: () => void
  generating: boolean
  genStatus: string
  decks: Deck[]
  setCurrentDeck: (d: Deck) => void
  setSelectedSlideIndex: (i: number) => void
  setView: (v: ViewType) => void
  sampleMode: boolean
  inputMode: InputMode
  setInputMode: (v: InputMode) => void
  deckUrl: string
  setDeckUrl: (v: string) => void
}) {
  const recentDecks = decks.slice(0, 6)

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto py-12 px-6">
        {/* Hero */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold tracking-tight text-foreground mb-3 font-serif">
            Create a presentation
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed">
            Describe your topic or paste a slide deck URL to extract and recreate it.
          </p>
        </div>

        {/* Prompt Card */}
        <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-6 shadow-md mb-8">
          {/* Input Mode Toggle */}
          <div className="flex items-center gap-2 mb-5">
            <button
              onClick={() => setInputMode('prompt')}
              disabled={generating}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all duration-200 ${inputMode === 'prompt' ? 'bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] shadow-sm' : 'bg-[hsl(var(--secondary))] text-muted-foreground hover:text-foreground hover:bg-[hsl(var(--muted))]'}`}
            >
              <HiCommandLine className="w-3.5 h-3.5" />
              <span>Describe Topic</span>
            </button>
            <button
              onClick={() => setInputMode('url')}
              disabled={generating}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all duration-200 ${inputMode === 'url' ? 'bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] shadow-sm' : 'bg-[hsl(var(--secondary))] text-muted-foreground hover:text-foreground hover:bg-[hsl(var(--muted))]'}`}
            >
              <HiLink className="w-3.5 h-3.5" />
              <span>Import from URL</span>
            </button>
          </div>

          {/* Prompt or URL Input */}
          {inputMode === 'prompt' ? (
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your presentation... e.g. A quarterly business review covering revenue, growth metrics, and next quarter plans"
              rows={4}
              disabled={generating}
              className="w-full bg-[hsl(var(--input))] border border-[hsl(var(--border))] rounded-xl p-4 text-sm text-foreground placeholder:text-muted-foreground resize-none outline-none focus:border-[hsl(var(--accent))] transition-colors leading-relaxed mb-5"
            />
          ) : (
            <div className="mb-5">
              <div className="relative">
                <HiLink className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="url"
                  value={deckUrl}
                  onChange={(e) => setDeckUrl(e.target.value)}
                  placeholder="Paste a slide deck URL... e.g. https://docs.google.com/presentation/d/..."
                  disabled={generating}
                  className="w-full bg-[hsl(var(--input))] border border-[hsl(var(--border))] rounded-xl pl-11 pr-4 py-4 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-[hsl(var(--accent))] transition-colors leading-relaxed"
                />
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground leading-relaxed">
                Supports Google Slides, SlideShare, and other public presentation URLs. The AI will extract all content, structure, colors, and layout from the deck.
              </p>
            </div>
          )}

          {/* Theme Selector */}
          <div className="mb-5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
              Theme
            </label>
            <div className="flex flex-wrap gap-2">
              {THEMES.map((theme) => (
                <button
                  key={theme}
                  onClick={() => setSelectedTheme(theme)}
                  disabled={generating}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${selectedTheme === theme ? 'bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] shadow-sm shadow-[hsl(var(--accent))]/20' : 'bg-[hsl(var(--secondary))] text-muted-foreground hover:text-foreground hover:bg-[hsl(var(--muted))]'}`}
                >
                  {theme}
                </button>
              ))}
            </div>
          </div>

          {/* Slide Count */}
          <div className="mb-6">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
              Number of Slides
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  if (slideCount === null) {
                    setSlideCount(8)
                  } else if (slideCount > 4) {
                    setSlideCount(slideCount - 1)
                  }
                }}
                disabled={generating}
                className="w-8 h-8 rounded-lg bg-[hsl(var(--secondary))] flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-[hsl(var(--muted))] transition-colors disabled:opacity-50"
              >
                <HiMinus className="w-4 h-4" />
              </button>
              <span className="text-sm font-medium text-foreground min-w-[60px] text-center">
                {slideCount === null ? 'Auto' : slideCount}
              </span>
              <button
                onClick={() => {
                  if (slideCount === null) {
                    setSlideCount(8)
                  } else if (slideCount < 20) {
                    setSlideCount(slideCount + 1)
                  }
                }}
                disabled={generating}
                className="w-8 h-8 rounded-lg bg-[hsl(var(--secondary))] flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-[hsl(var(--muted))] transition-colors disabled:opacity-50"
              >
                <HiPlus className="w-4 h-4" />
              </button>
              {slideCount !== null && (
                <button
                  onClick={() => setSlideCount(null)}
                  className="text-[10px] text-muted-foreground hover:text-foreground ml-2 underline underline-offset-2"
                >
                  Reset to Auto
                </button>
              )}
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={onGenerate}
            disabled={generating || (inputMode === 'prompt' ? !prompt.trim() : !deckUrl.trim())}
            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[hsl(var(--accent))]/20"
          >
            {generating ? (
              <>
                <HiArrowPath className="w-5 h-5 animate-spin" />
                <span>{genStatus || 'Generating...'}</span>
              </>
            ) : inputMode === 'url' ? (
              <>
                <HiLink className="w-5 h-5" />
                <span>Import & Generate Deck</span>
              </>
            ) : (
              <>
                <HiSparkles className="w-5 h-5" />
                <span>Generate Deck</span>
              </>
            )}
          </button>

          {genStatus && generating && (
            <p className="mt-3 text-center text-xs text-[hsl(var(--accent))]">{genStatus}</p>
          )}
        </div>

        {/* Recent Decks */}
        {recentDecks.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-foreground">Recent Decks</h2>
              {decks.length > 6 && (
                <button
                  onClick={() => setView('history')}
                  className="text-xs text-[hsl(var(--accent))] hover:underline"
                >
                  View all
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentDecks.map((deck) => (
                <button
                  key={deck.id}
                  onClick={() => {
                    setCurrentDeck(deck)
                    setSelectedSlideIndex(0)
                    setView('editor')
                  }}
                  className="text-left bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4 hover:border-[hsl(var(--accent))]/40 hover:shadow-md transition-all duration-200 group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <HiPresentationChartBar className="w-5 h-5 text-[hsl(var(--accent))] flex-shrink-0" />
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[hsl(var(--secondary))] text-muted-foreground">
                      {deck.theme}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground truncate group-hover:text-[hsl(var(--accent))] transition-colors mb-1">
                    {deck.title}
                  </h3>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span>{deck.total_slides} slides</span>
                    <span>{formatDate(deck.created_at)}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ── History Screen ──
function HistoryScreen({
  decks,
  setDecks,
  setCurrentDeck,
  setSelectedSlideIndex,
  setView,
}: {
  decks: Deck[]
  setDecks: (d: Deck[]) => void
  setCurrentDeck: (d: Deck) => void
  setSelectedSlideIndex: (i: number) => void
  setView: (v: ViewType) => void
}) {
  const [search, setSearch] = useState('')
  const [filterTheme, setFilterTheme] = useState<string | null>(null)

  const filtered = decks.filter((d) => {
    const matchesSearch = !search || d.title.toLowerCase().includes(search.toLowerCase())
    const matchesTheme = !filterTheme || d.theme === filterTheme
    return matchesSearch && matchesTheme
  })

  const themes = Array.from(new Set(decks.map((d) => d.theme)))

  const handleDelete = (id: string) => {
    setDecks(decks.filter((d) => d.id !== id))
  }

  const handleDuplicate = (deck: Deck) => {
    const dup: Deck = {
      ...deck,
      id: generateId(),
      title: `${deck.title} (Copy)`,
      created_at: new Date().toISOString(),
      slides: deck.slides.map((s) => ({ ...s })),
    }
    setDecks([dup, ...decks])
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto py-10 px-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground mb-6 font-serif">My Decks</h1>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-6">
          <div className="relative flex-1 w-full">
            <HiMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search decks..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[hsl(var(--input))] border border-[hsl(var(--border))] text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-[hsl(var(--accent))] transition-colors"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setFilterTheme(null)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${!filterTheme ? 'bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]' : 'bg-[hsl(var(--secondary))] text-muted-foreground hover:text-foreground'}`}
            >
              All
            </button>
            {themes.map((t) => (
              <button
                key={t}
                onClick={() => setFilterTheme(filterTheme === t ? null : t)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${filterTheme === t ? 'bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]' : 'bg-[hsl(var(--secondary))] text-muted-foreground hover:text-foreground'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Deck Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <HiPresentationChartBar className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {decks.length === 0 ? 'No decks yet' : 'No matching decks'}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {decks.length === 0 ? 'Generate your first presentation to get started.' : 'Try adjusting your search or filters.'}
            </p>
            {decks.length === 0 && (
              <button
                onClick={() => setView('prompt')}
                className="px-5 py-2.5 rounded-xl bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Create a Deck
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((deck) => (
              <div
                key={deck.id}
                className="group bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-5 hover:border-[hsl(var(--accent))]/40 hover:shadow-lg transition-all duration-200"
              >
                <div className="flex items-start justify-between mb-3">
                  <HiPresentationChartBar className="w-6 h-6 text-[hsl(var(--accent))]" />
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[hsl(var(--secondary))] text-muted-foreground">
                    {deck.theme}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-foreground truncate mb-1">{deck.title}</h3>
                <div className="flex items-center gap-3 text-[10px] text-muted-foreground mb-4">
                  <span>{deck.total_slides} slides</span>
                  <span>{formatDate(deck.created_at)}</span>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => {
                      setCurrentDeck(deck)
                      setSelectedSlideIndex(0)
                      setView('editor')
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] text-xs font-medium hover:opacity-90 transition-opacity"
                  >
                    <HiPencil className="w-3 h-3" />
                    Open
                  </button>
                  <button
                    onClick={() => handleDuplicate(deck)}
                    className="p-1.5 rounded-lg bg-[hsl(var(--secondary))] text-muted-foreground hover:text-foreground transition-colors"
                    title="Duplicate"
                  >
                    <HiDocumentDuplicate className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(deck.id)}
                    className="p-1.5 rounded-lg bg-[hsl(var(--secondary))] text-muted-foreground hover:text-[hsl(var(--destructive))] transition-colors"
                    title="Delete"
                  >
                    <HiTrash className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Loading Skeleton ──
function GeneratingSkeleton({ genStatus }: { genStatus: string }) {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center max-w-md">
        <div className="relative w-16 h-16 mx-auto mb-6">
          <div className="absolute inset-0 rounded-full border-2 border-[hsl(var(--accent))]/20" />
          <div className="absolute inset-0 rounded-full border-2 border-t-[hsl(var(--accent))] animate-spin" />
          <HiSparkles className="absolute inset-0 m-auto w-6 h-6 text-[hsl(var(--accent))]" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">Generating your deck</h3>
        <p className="text-sm text-[hsl(var(--accent))] animate-pulse">{genStatus || 'Preparing...'}</p>
        <div className="mt-8 space-y-3 w-80 mx-auto">
          <div className="h-3 rounded-full bg-[hsl(var(--muted))] animate-pulse" />
          <div className="h-3 rounded-full bg-[hsl(var(--muted))] animate-pulse w-4/5" />
          <div className="h-3 rounded-full bg-[hsl(var(--muted))] animate-pulse w-3/5" />
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════
// ── MAIN PAGE ──
// ══════════════════════════════════════════════════
export default function Page() {
  // ── State ──
  const [view, setView] = useState<ViewType>('prompt')
  const [currentDeck, setCurrentDeck] = useState<Deck | null>(null)
  const [selectedSlideIndex, setSelectedSlideIndex] = useState(0)
  const [decks, setDecks] = useState<Deck[]>([])
  const [generating, setGenerating] = useState(false)
  const [rewriting, setRewriting] = useState(false)
  const [genStatus, setGenStatus] = useState('')
  const [prompt, setPrompt] = useState('')
  const [selectedTheme, setSelectedTheme] = useState('Corporate')
  const [slideCount, setSlideCount] = useState<number | null>(null)
  const [rewriteFeedback, setRewriteFeedback] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [sampleMode, setSampleMode] = useState(false)
  const [inputMode, setInputMode] = useState<InputMode>('prompt')
  const [deckUrl, setDeckUrl] = useState('')
  const [editingDeckTitle, setEditingDeckTitle] = useState(false)
  const [tempDeckTitle, setTempDeckTitle] = useState('')
  const [rewriteStatus, setRewriteStatus] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [dragIndex, setDragIndex] = useState<number | null>(null)

  const mountedRef = useRef(false)

  // ── Load decks from localStorage on mount ──
  useEffect(() => {
    if (mountedRef.current) return
    mountedRef.current = true
    try {
      const saved = localStorage.getItem('orbit_decks')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          setDecks(parsed)
        }
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  // ── Persist decks to localStorage ──
  useEffect(() => {
    if (mountedRef.current) {
      try {
        localStorage.setItem('orbit_decks', JSON.stringify(decks))
      } catch {
        // ignore quota errors
      }
    }
  }, [decks])

  // ── Sample mode ──
  useEffect(() => {
    if (sampleMode) {
      setPrompt('Quarterly business strategy review covering revenue performance, market analysis, growth targets, and next quarter action items')
      setSelectedTheme('Corporate')
      setSlideCount(6)
      // Only add sample decks if no decks exist
      if (decks.length === 0) {
        setDecks(SAMPLE_DECKS)
      }
    } else {
      setPrompt('')
      setSelectedTheme('Corporate')
      setSlideCount(null)
    }
  }, [sampleMode])

  // ── Generate Deck ──
  const handleGenerate = useCallback(async () => {
    // Validate based on input mode
    if (inputMode === 'prompt' && !prompt.trim()) return
    if (inputMode === 'url' && !deckUrl.trim()) return
    if (generating) return

    setGenerating(true)
    setErrorMsg('')
    setView('editor')

    let message: string

    if (inputMode === 'url') {
      // URL-based extraction mode
      setGenStatus('Extracting deck content from URL...')
      const slideCountText = slideCount === null
        ? 'Auto - preserve original slide count'
        : `${slideCount}`

      message = `Extract and recreate the presentation deck from this URL: ${deckUrl.trim()}

Please analyze the URL and extract all content including slide titles, bullet points, speaker notes, layout types, color theme, and design style. Recreate the entire deck faithfully.

Style/Theme to apply: ${selectedTheme}
Number of slides: ${slideCountText}

Important: Preserve the original content, structure, and flow as closely as possible while enhancing it. Identify the color scheme and layout used in the original deck.`
    } else {
      // Standard prompt-based generation
      setGenStatus('Structuring outline...')
      const slideCountText = slideCount === null
        ? 'Auto - determine the best count'
        : `${slideCount}`

      message = `Generate a presentation deck about: ${prompt.trim()}\nStyle/Theme: ${selectedTheme}\nNumber of slides: ${slideCountText}`
    }

    try {
      // Simulate status progression
      const statusTimer1 = setTimeout(() => {
        setGenStatus(inputMode === 'url' ? 'Analyzing slide structure...' : 'Writing content...')
      }, 8000)
      const statusTimer2 = setTimeout(() => {
        setGenStatus(inputMode === 'url' ? 'Recreating slides...' : 'Finalizing deck...')
      }, 18000)
      const statusTimer3 = setTimeout(() => {
        setGenStatus('Finalizing deck...')
      }, 28000)

      const result: AIAgentResponse = await callAIAgent(message, DECK_MANAGER_ID)

      clearTimeout(statusTimer1)
      clearTimeout(statusTimer2)
      clearTimeout(statusTimer3)

      if (result.success) {
        // Robust response extraction — handles multiple nesting levels
        let parsed: any = null

        // Try all known paths where deck data might live
        const tryExtract = (obj: any): any => {
          if (!obj || typeof obj !== 'object') return null
          // Direct deck shape: has slides array
          if (Array.isArray(obj.slides)) return obj
          // Nested in result
          if (obj.result && typeof obj.result === 'object') {
            if (Array.isArray(obj.result.slides)) return obj.result
            // Double-nested result.result
            if (obj.result.result && typeof obj.result.result === 'object' && Array.isArray(obj.result.result.slides)) return obj.result.result
          }
          // Nested in response
          if (obj.response && typeof obj.response === 'object') {
            if (Array.isArray(obj.response.slides)) return obj.response
            if (obj.response.result && typeof obj.response.result === 'object' && Array.isArray(obj.response.result.slides)) return obj.response.result
          }
          // Nested in data
          if (obj.data && typeof obj.data === 'object' && Array.isArray(obj.data.slides)) return obj.data
          return null
        }

        // First try the response object
        parsed = tryExtract(result.response)

        // Then try the raw result itself
        if (!parsed) parsed = tryExtract(result)

        // If still a string somewhere, try parsing it
        if (!parsed) {
          const rawStr = result?.raw_response || result?.response?.result?.text || result?.response?.message
          if (typeof rawStr === 'string') {
            try {
              const fromStr = JSON.parse(rawStr)
              parsed = tryExtract(fromStr) || fromStr
            } catch {
              // Try to find JSON in the string
              const jsonMatch = rawStr.match(/\{[\s\S]*"slides"\s*:\s*\[[\s\S]*\][\s\S]*\}/)
              if (jsonMatch) {
                try { parsed = JSON.parse(jsonMatch[0]) } catch {}
              }
            }
          }
        }

        // Fallback: direct access
        if (!parsed) {
          parsed = result?.response?.result
          if (typeof parsed === 'string') {
            try { parsed = JSON.parse(parsed) } catch {}
          }
        }

        const deckTitle = parsed?.deck_title || parsed?.title || 'Untitled Deck'
        const slides: Slide[] = Array.isArray(parsed?.slides) ? parsed.slides.map((s: any, i: number) => ({
          slide_number: s?.slide_number ?? i + 1,
          title: s?.title ?? `Slide ${i + 1}`,
          content: Array.isArray(s?.content) ? s.content : (typeof s?.content === 'string' ? [s.content] : []),
          speaker_notes: s?.speaker_notes ?? '',
          layout: s?.layout ?? 'content',
        })) : []

        const theme = parsed?.theme || selectedTheme

        // Extract PDF from module_outputs at TOP level
        let pdfUrl: string | undefined
        const artifactFiles = result?.module_outputs?.artifact_files
        if (Array.isArray(artifactFiles) && artifactFiles.length > 0) {
          pdfUrl = artifactFiles[0]?.file_url
        }

        // If no slides parsed, show helpful error
        if (slides.length === 0) {
          console.error('Deck generation: No slides found in response', JSON.stringify(result).substring(0, 500))
          setErrorMsg('The AI generated a response but no slides could be extracted. Please try again with a different prompt.')
          setGenStatus('')
          setView('prompt')
          return
        }

        const newDeck: Deck = {
          id: generateId(),
          title: deckTitle,
          theme: theme,
          total_slides: slides.length || parsed?.total_slides || 0,
          slides,
          created_at: new Date().toISOString(),
          pdfUrl,
        }

        setCurrentDeck(newDeck)
        setDecks((prev) => [newDeck, ...prev])
        setSelectedSlideIndex(0)
        setView('editor')
        setPrompt('')
        setDeckUrl('')
        setGenStatus('')
      } else {
        console.error('Deck generation failed:', result?.error, result?.response?.message)
        setErrorMsg(result?.error || result?.response?.message || 'Failed to generate deck. Please try again.')
        setGenStatus('')
        setView('prompt')
      }
    } catch (err) {
      console.error('Deck generation error:', err)
      setErrorMsg('An unexpected error occurred. Please try again.')
      setGenStatus('')
      setView('prompt')
    } finally {
      setGenerating(false)
    }
  }, [prompt, deckUrl, inputMode, selectedTheme, slideCount, generating])

  // ── Rewrite Slide ──
  const handleRewrite = useCallback(async () => {
    if (!rewriteFeedback.trim() || rewriting || !currentDeck) return

    const slide = Array.isArray(currentDeck.slides) ? currentDeck.slides[selectedSlideIndex] : null
    if (!slide) return

    setRewriting(true)
    setRewriteStatus('Rewriting slide...')

    const bulletText = Array.isArray(slide.content) ? slide.content.join('\n  - ') : ''

    const editPrompt = `Please rewrite the following slide based on my feedback.

Current slide:
- Slide Number: ${slide.slide_number}
- Title: ${slide.title}
- Content:
  - ${bulletText}
- Speaker Notes: ${slide.speaker_notes}
- Layout: ${slide.layout}

Deck context: ${currentDeck.title} | Theme: ${currentDeck.theme}

My feedback: ${rewriteFeedback.trim()}`

    try {
      const editResult: AIAgentResponse = await callAIAgent(editPrompt, SLIDE_EDITOR_ID)

      if (editResult.success) {
        // Robust extraction for slide editor response
        let editParsed: any = null

        const tryExtractSlide = (obj: any): any => {
          if (!obj || typeof obj !== 'object') return null
          // Direct slide shape: has title and (content array or slide_number)
          if (obj.title && (Array.isArray(obj.content) || obj.slide_number !== undefined)) return obj
          if (obj.result && typeof obj.result === 'object') {
            if (obj.result.title && (Array.isArray(obj.result.content) || obj.result.slide_number !== undefined)) return obj.result
            if (obj.result.result && typeof obj.result.result === 'object') return obj.result.result
          }
          if (obj.response && typeof obj.response === 'object') {
            if (obj.response.title) return obj.response
            if (obj.response.result) return obj.response.result
          }
          return null
        }

        editParsed = tryExtractSlide(editResult.response)
        if (!editParsed) editParsed = tryExtractSlide(editResult)

        if (!editParsed) {
          editParsed = editResult?.response?.result
          if (typeof editParsed === 'string') {
            try { editParsed = JSON.parse(editParsed) } catch {}
          }
        }

        const updatedSlide: Slide = {
          slide_number: editParsed?.slide_number ?? slide.slide_number,
          title: editParsed?.title ?? slide.title,
          content: Array.isArray(editParsed?.content) ? editParsed.content : slide.content,
          speaker_notes: editParsed?.speaker_notes ?? slide.speaker_notes,
          layout: editParsed?.layout ?? slide.layout,
        }

        const newSlides = [...currentDeck.slides]
        newSlides[selectedSlideIndex] = updatedSlide

        const updatedDeck = { ...currentDeck, slides: newSlides }
        setCurrentDeck(updatedDeck)
        setDecks((prev) => prev.map((d) => d.id === updatedDeck.id ? updatedDeck : d))
        setRewriteFeedback('')
        setRewriteStatus('Slide rewritten successfully!')
        setTimeout(() => setRewriteStatus(''), 3000)
      } else {
        setRewriteStatus(`Error: ${editResult?.error ?? 'Rewrite failed'}`)
      }
    } catch {
      setRewriteStatus('Error: An unexpected error occurred.')
    } finally {
      setRewriting(false)
    }
  }, [rewriteFeedback, rewriting, currentDeck, selectedSlideIndex])

  // ── Update slide ──
  const handleUpdateSlide = useCallback((updated: Slide) => {
    if (!currentDeck) return
    const newSlides = Array.isArray(currentDeck.slides) ? [...currentDeck.slides] : []
    newSlides[selectedSlideIndex] = updated
    const updatedDeck = { ...currentDeck, slides: newSlides }
    setCurrentDeck(updatedDeck)
    setDecks((prev) => prev.map((d) => d.id === updatedDeck.id ? updatedDeck : d))
  }, [currentDeck, selectedSlideIndex])

  // ── Delete slide ──
  const handleDeleteSlide = useCallback((index: number) => {
    if (!currentDeck) return
    const slides = Array.isArray(currentDeck.slides) ? [...currentDeck.slides] : []
    if (slides.length <= 1) return
    slides.splice(index, 1)
    slides.forEach((s, i) => { s.slide_number = i + 1 })
    const updatedDeck = { ...currentDeck, slides, total_slides: slides.length }
    setCurrentDeck(updatedDeck)
    setDecks((prev) => prev.map((d) => d.id === updatedDeck.id ? updatedDeck : d))
    if (selectedSlideIndex >= slides.length) {
      setSelectedSlideIndex(slides.length - 1)
    }
  }, [currentDeck, selectedSlideIndex])

  // ── Drag and Drop ──
  const handleDragStart = (index: number) => setDragIndex(index)
  const handleDragOver = (e: React.DragEvent) => e.preventDefault()
  const handleDrop = useCallback((targetIndex: number) => {
    if (dragIndex === null || !currentDeck) return
    const newSlides = Array.isArray(currentDeck.slides) ? [...currentDeck.slides] : []
    const [dragged] = newSlides.splice(dragIndex, 1)
    newSlides.splice(targetIndex, 0, dragged)
    newSlides.forEach((s, i) => { s.slide_number = i + 1 })
    const updatedDeck = { ...currentDeck, slides: newSlides }
    setCurrentDeck(updatedDeck)
    setDecks((prev) => prev.map((d) => d.id === updatedDeck.id ? updatedDeck : d))
    // Adjust selected slide index to follow the moved slide
    if (selectedSlideIndex === dragIndex) {
      setSelectedSlideIndex(targetIndex)
    }
    setDragIndex(null)
  }, [dragIndex, currentDeck, selectedSlideIndex])

  // ── Deck title edit ──
  const handleDeckTitleSave = () => {
    if (!currentDeck) return
    const updatedDeck = { ...currentDeck, title: tempDeckTitle || currentDeck.title }
    setCurrentDeck(updatedDeck)
    setDecks((prev) => prev.map((d) => d.id === updatedDeck.id ? updatedDeck : d))
    setEditingDeckTitle(false)
  }

  // ── Export PDF ──
  const handleExportPdf = () => {
    if (currentDeck?.pdfUrl) {
      window.open(currentDeck.pdfUrl, '_blank')
    }
  }

  // ── Current slide ──
  const currentSlide = currentDeck && Array.isArray(currentDeck.slides) && currentDeck.slides[selectedSlideIndex]
    ? currentDeck.slides[selectedSlideIndex]
    : null

  const currentSlides = currentDeck && Array.isArray(currentDeck.slides) ? currentDeck.slides : []

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Sidebar */}
        <Sidebar
          view={view}
          setView={setView}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        {/* Main Area */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Header */}
          <header className="flex items-center justify-between px-6 py-3 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))]/50 backdrop-blur-sm flex-shrink-0">
            <div className="flex items-center gap-3">
              {view === 'editor' && (
                <button
                  onClick={() => setView('prompt')}
                  className="p-2 rounded-lg hover:bg-[hsl(var(--secondary))] text-muted-foreground hover:text-foreground transition-colors"
                >
                  <HiArrowLeft className="w-4 h-4" />
                </button>
              )}
              {view === 'editor' && currentDeck ? (
                editingDeckTitle ? (
                  <input
                    type="text"
                    value={tempDeckTitle}
                    onChange={(e) => setTempDeckTitle(e.target.value)}
                    onBlur={handleDeckTitleSave}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleDeckTitleSave() }}
                    autoFocus
                    className="text-sm font-semibold bg-transparent border-b border-[hsl(var(--accent))] outline-none text-foreground"
                  />
                ) : (
                  <button
                    onClick={() => {
                      setTempDeckTitle(currentDeck.title)
                      setEditingDeckTitle(true)
                    }}
                    className="text-sm font-semibold text-foreground hover:text-[hsl(var(--accent))] transition-colors flex items-center gap-1.5"
                  >
                    {currentDeck.title}
                    <HiPencil className="w-3 h-3 opacity-40" />
                  </button>
                )
              ) : (
                <span className="text-sm font-semibold text-foreground font-serif">
                  {view === 'history' ? 'My Decks' : 'Orbit'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {/* Sample Data Toggle */}
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="text-xs text-muted-foreground">Sample Data</span>
                <button
                  onClick={() => setSampleMode(!sampleMode)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${sampleMode ? 'bg-[hsl(var(--accent))]' : 'bg-[hsl(var(--muted))]'}`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${sampleMode ? 'translate-x-[18px]' : 'translate-x-[3px]'}`}
                  />
                </button>
              </label>

              {view === 'editor' && (
                <button
                  onClick={handleExportPdf}
                  disabled={!currentDeck?.pdfUrl}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${currentDeck?.pdfUrl ? 'bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] hover:opacity-90' : 'bg-[hsl(var(--muted))] text-muted-foreground cursor-not-allowed'}`}
                  title={currentDeck?.pdfUrl ? 'Download PDF' : 'PDF not available'}
                >
                  <HiDocumentArrowDown className="w-4 h-4" />
                  <span>Export PDF</span>
                </button>
              )}
            </div>
          </header>

          {/* Error Message */}
          {errorMsg && (
            <div className="mx-6 mt-3 p-3 rounded-xl border border-[hsl(var(--destructive))]/30 bg-[hsl(var(--destructive))]/10 text-sm text-[hsl(var(--destructive))]">
              {errorMsg}
              <button
                onClick={() => setErrorMsg('')}
                className="ml-2 underline text-xs"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Content Area */}
          {view === 'prompt' && (
            <PromptScreen
              prompt={prompt}
              setPrompt={setPrompt}
              selectedTheme={selectedTheme}
              setSelectedTheme={setSelectedTheme}
              slideCount={slideCount}
              setSlideCount={setSlideCount}
              onGenerate={handleGenerate}
              generating={generating}
              genStatus={genStatus}
              decks={decks}
              setCurrentDeck={setCurrentDeck}
              setSelectedSlideIndex={setSelectedSlideIndex}
              setView={setView}
              sampleMode={sampleMode}
              inputMode={inputMode}
              setInputMode={setInputMode}
              deckUrl={deckUrl}
              setDeckUrl={setDeckUrl}
            />
          )}

          {view === 'editor' && generating && (
            <GeneratingSkeleton genStatus={genStatus} />
          )}

          {view === 'editor' && !generating && currentDeck && (
            <div className="flex-1 flex overflow-hidden">
              {/* Left: Slide Thumbnails */}
              <div className="w-52 border-r border-[hsl(var(--border))] bg-[hsl(var(--card))]/30 p-3 overflow-y-auto flex-shrink-0">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Slides ({currentSlides.length})
                  </span>
                </div>
                <div className="space-y-2">
                  {currentSlides.map((slide, idx) => (
                    <SlideThumbnail
                      key={`${slide.slide_number}-${idx}`}
                      slide={slide}
                      index={idx}
                      isActive={selectedSlideIndex === idx}
                      onSelect={() => setSelectedSlideIndex(idx)}
                      onDelete={() => handleDeleteSlide(idx)}
                      onDragStart={() => handleDragStart(idx)}
                      onDragOver={handleDragOver}
                      onDrop={() => handleDrop(idx)}
                      totalSlides={currentSlides.length}
                    />
                  ))}
                </div>
              </div>

              {/* Center: Slide Preview */}
              <div className="flex-1 p-6 overflow-y-auto flex flex-col">
                <SlidePreview
                  slide={currentSlide}
                  onUpdateSlide={handleUpdateSlide}
                />
              </div>

              {/* Right: Notes & AI Rewrite */}
              <div className="w-72 border-l border-[hsl(var(--border))] bg-[hsl(var(--card))]/30 p-4 flex-shrink-0 overflow-hidden">
                <RightPanel
                  slide={currentSlide}
                  currentDeck={currentDeck}
                  rewriteFeedback={rewriteFeedback}
                  setRewriteFeedback={setRewriteFeedback}
                  onRewrite={handleRewrite}
                  rewriting={rewriting}
                  onUpdateSlide={handleUpdateSlide}
                  rewriteStatus={rewriteStatus}
                />
              </div>
            </div>
          )}

          {view === 'editor' && !generating && !currentDeck && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <HiPresentationChartBar className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-muted-foreground text-sm">No deck loaded</p>
                <button
                  onClick={() => setView('prompt')}
                  className="mt-3 text-xs text-[hsl(var(--accent))] hover:underline"
                >
                  Go to Home
                </button>
              </div>
            </div>
          )}

          {view === 'history' && (
            <HistoryScreen
              decks={decks}
              setDecks={setDecks}
              setCurrentDeck={setCurrentDeck}
              setSelectedSlideIndex={setSelectedSlideIndex}
              setView={setView}
            />
          )}
        </div>
      </div>
    </ErrorBoundary>
  )
}

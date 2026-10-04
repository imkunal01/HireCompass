"use client"

import React, { useState } from "react"
import Link from "next/link"
import {
  Compass,
  Briefcase,
  Terminal,
  FolderGit2,
  CalendarCheck,
  Flame,
  Star,
  Zap,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Download,
  Sparkles,
  Layers,
  ChevronRight,
  TrendingUp,
  BrainCircuit,
  ListChecks,
  Clock,
  Play,
  Activity,
  Code2,
  Lock,
} from "lucide-react"
import { Logo } from "@/components/ui/logo"
import { cn } from "@/lib/utils"

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState<"griller" | "assessment" | "pipeline">("griller")

  return (
    <div className="min-h-screen bg-[#06090E] text-slate-100 selection:bg-emerald-500/30 overflow-x-hidden font-sans">

      {/* ── Ambient Background Glows ── */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-emerald-500/15 via-teal-500/8 to-transparent blur-[140px] rounded-full pointer-events-none -z-10" />
      <div className="fixed top-1/3 right-0 w-[500px] h-[400px] bg-emerald-600/10 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="fixed bottom-10 left-10 w-[600px] h-[350px] bg-teal-600/8 blur-[140px] rounded-full pointer-events-none -z-10" />

      {/* ── Floating Navigation Header ── */}
      <header className="fixed top-4 left-0 right-0 z-50 mx-auto w-[94%] max-w-7xl">
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 rounded-full bg-[#090E17]/85 backdrop-blur-2xl border border-emerald-500/25 shadow-2xl shadow-black/80">
          <Logo size="md" href="/" />

          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#arena" className="hover:text-white transition-colors">Interview Arena</a>
            <a href="#workflow" className="hover:text-white transition-colors">Workflow</a>
            <a href="#primer" className="hover:text-white transition-colors">15m Primer</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-1.5 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold px-4 py-2 text-xs shadow-lg shadow-emerald-500/25 transition-all hover:scale-[1.03] active:scale-95"
            >
              <span>Launch App</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero Section ── */}
      <section className="relative pt-36 sm:pt-44 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        {/* Eyebrow badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-bold tracking-wide uppercase shadow-sm mb-6 animate-fade-in-up">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34D399]" />
          <span>The Next-Generation Career Operating System</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white max-w-5xl mx-auto leading-[1.1] sm:leading-[1.08]">
          Navigate Your Tech Career from{" "}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-teal-300 to-mint-200">
            Application to Offer.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-base sm:text-xl text-slate-400 max-w-3xl mx-auto leading-relaxed font-normal">
          The unified workspace for software engineers to track applications, defend real project code against AI Staff Engineers, simulate Capgemini assessments, and conquer technical interviews.
        </p>

        {/* Action CTAs */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/dashboard"
            className="w-full sm:w-auto flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-500 text-slate-950 font-black px-7 py-3.5 text-sm sm:text-base shadow-xl shadow-emerald-500/30 hover:shadow-emerald-500/45 transition-all hover:scale-[1.02] active:scale-95"
          >
            <span>Launch Mission Control</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/assessment"
            className="w-full sm:w-auto flex items-center justify-center gap-2.5 rounded-2xl border border-slate-750 bg-[#0F1626]/80 hover:bg-[#151E33] hover:border-emerald-500/40 text-slate-200 px-6 py-3.5 text-sm sm:text-base font-bold transition-all hover:scale-[1.02]"
          >
            <Terminal className="h-4 w-4 text-emerald-400" />
            <span>Try AI Assessment Exam</span>
          </Link>
        </div>

        {/* Highlight Metrics Strip */}
        <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-8 border-t border-slate-800/80">
          <div className="space-y-1">
            <p className="text-2xl sm:text-3xl font-black text-white tabular-nums">+45%</p>
            <p className="text-xs text-slate-400">Response Velocity</p>
          </div>
          <div className="space-y-1">
            <p className="text-2xl sm:text-3xl font-black text-emerald-400 tabular-nums">100-Pt</p>
            <p className="text-xs text-slate-400">Exam Proctoring Rubric</p>
          </div>
          <div className="space-y-1">
            <p className="text-2xl sm:text-3xl font-black text-white tabular-nums">15-Min</p>
            <p className="text-xs text-slate-400">Pre-Interview Adrenaline Primer</p>
          </div>
          <div className="space-y-1">
            <p className="text-2xl sm:text-3xl font-black text-teal-300 tabular-nums">Zero</p>
            <p className="text-xs text-slate-400">Wasted AI Token Quotas</p>
          </div>
        </div>

        {/* ── Interactive Hero Showcase Mockup ── */}
        <div className="mt-14 relative mx-auto max-w-5xl rounded-3xl border border-emerald-500/30 bg-[#090F1B]/90 backdrop-blur-2xl shadow-2xl shadow-black/90 p-4 sm:p-6 overflow-hidden text-left">
          {/* Top Window Chrome */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-500/80" />
              <span className="h-3 w-3 rounded-full bg-amber-500/80" />
              <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
              <span className="text-xs text-slate-400 font-mono ml-2">hirecompass.live / mission-control</span>
            </div>

            {/* Showcase View Switcher */}
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
              <button
                onClick={() => setActiveTab("griller")}
                className={cn(
                  "px-3 py-1 rounded-lg font-semibold transition-all",
                  activeTab === "griller"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "text-slate-400 hover:text-white"
                )}
              >
                The Griller Defense
              </button>
              <button
                onClick={() => setActiveTab("assessment")}
                className={cn(
                  "px-3 py-1 rounded-lg font-semibold transition-all",
                  activeTab === "assessment"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "text-slate-400 hover:text-white"
                )}
              >
                Capgemini Exam Simulator
              </button>
              <button
                onClick={() => setActiveTab("pipeline")}
                className={cn(
                  "px-3 py-1 rounded-lg font-semibold transition-all",
                  activeTab === "pipeline"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "text-slate-400 hover:text-white"
                )}
              >
                Pipeline Radar
              </button>
            </div>
          </div>

          {/* Tab 1: The Griller Mockup */}
          {activeTab === "griller" && (
            <div className="space-y-4 font-mono text-xs animate-in fade-in duration-200">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-emerald-400" />
                  <span className="font-bold text-white">Project: Real-Time Collaboration Chat Engine</span>
                  <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-emerald-400 font-bold">Staff Systems Engineer Persona</span>
                </div>
                <span className="text-emerald-400 font-bold">Live Defense Score: 9.4/10</span>
              </div>

              <div className="p-4 rounded-xl bg-[#070B13] border border-slate-800/80 space-y-2">
                <p className="text-emerald-400 font-bold flex items-center gap-1.5">
                  <span>Interviewer [Staff Systems Engineer]:</span>
                </p>
                <p className="text-slate-300 leading-relaxed font-sans text-xs sm:text-sm">
                  &quot;You mentioned using Redis Pub/Sub for broadcast fanout across WebSocket nodes. In a network partition where the primary Redis cluster nodes fail over, how do you prevent split-brain message duplication and dropped sequence acks?&quot;
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-800 space-y-1">
                  <p className="text-[11px] text-slate-400">Technical Depth</p>
                  <p className="text-lg font-black text-emerald-400">10 / 10</p>
                  <p className="text-[10px] text-slate-500 font-sans">Accurately cites Redis Raft sentinel quorum</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-800 space-y-1">
                  <p className="text-[11px] text-slate-400">Trade-Off Awareness</p>
                  <p className="text-lg font-black text-teal-300">9 / 10</p>
                  <p className="text-[10px] text-slate-500 font-sans">Justifies idempotent deduplication cache</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-800 space-y-1">
                  <p className="text-[11px] text-slate-400">Composure & Articulation</p>
                  <p className="text-lg font-black text-white">9.5 / 10</p>
                  <p className="text-[10px] text-slate-500 font-sans">Zero defensive backtracking</p>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Assessment Exam Mockup */}
          {activeTab === "assessment" && (
            <div className="space-y-4 font-mono text-xs animate-in fade-in duration-200">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-emerald-400" />
                  <span className="font-bold text-white">Capgemini AI Coding Simulator — Stage 4: Code Review</span>
                </div>
                <span className="text-emerald-400 font-bold">Proctored Session #CPG-4091</span>
              </div>

              <div className="p-4 rounded-xl bg-[#070B13] border border-slate-800 space-y-2">
                <p className="text-amber-400 font-bold">⚠️ Intentional Seeded Defect Detected in Generated Draft:</p>
                <p className="text-slate-300 font-sans text-xs leading-relaxed">
                  Line 24: Off-by-one boundary flaw in interval merge comparator. The agent requires candidate to pinpoint the edge case before authorizing code submission.
                </p>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-sans">
                <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold">
                  1. Understanding (25/25)
                </div>
                <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold">
                  2. Approach (25/25)
                </div>
                <div className="p-2.5 rounded-lg bg-emerald-500/20 border border-emerald-400 text-white font-bold animate-pulse">
                  3. Code Review (Active)
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900/40 border border-slate-800 text-slate-500">
                  4. Final Rubric
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Pipeline Radar Mockup */}
          {activeTab === "pipeline" && (
            <div className="space-y-3 font-sans animate-in fade-in duration-200">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-900/50 border border-slate-800">
                  <p className="text-xs text-slate-400 font-medium">Google</p>
                  <p className="text-sm font-bold text-white">Software Engineer Intern</p>
                  <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold bg-violet-500/20 text-violet-300">
                    Round 2 Technical Interview in 2d
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-900/50 border border-slate-800">
                  <p className="text-xs text-slate-400 font-medium">Stripe</p>
                  <p className="text-sm font-bold text-white">Fullstack Developer</p>
                  <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300">
                    Follow-up Note Due (7d elapsed)
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-900/50 border border-slate-800">
                  <p className="text-xs text-slate-400 font-medium">Linear</p>
                  <p className="text-sm font-bold text-white">Product Engineer</p>
                  <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                    Offer Received 🎉
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── 4 Semantic Workflow Engines Showcase ── */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-3 mb-16">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
            Four Unified Engineering Workflows
          </p>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Built for Serious Software Engineers.
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
            No fragmented tools. Everything from sourcing to project defense to proctored AI assessments is connected in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Engine 1: Pipeline & Sourcing */}
          <div className="p-7 rounded-3xl border border-slate-800 bg-[#0B101B]/80 hover:border-emerald-500/30 transition-all group">
            <div className="h-10 w-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-5 group-hover:scale-110 transition-transform">
              <Briefcase className="h-5 w-5" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">1. Job Pipeline & Smart Sourcing</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Track opportunities in an interactive Kanban board or spreadsheet view. Paste any job link into our Smart JD Importer to extract skills, requirements, and match score instantly.
            </p>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Smart JD URL Scraper with AI entity extraction</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Ghosting Radar alerting on 10+ day silent applications</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Cold Outreach Studio generating tailored founder & recruiter notes</span>
              </li>
            </ul>
          </div>

          {/* Engine 2: Interview Arena & The Griller */}
          <div className="p-7 rounded-3xl border border-emerald-500/25 bg-[#0B101B]/80 hover:border-emerald-500/40 transition-all group shadow-lg shadow-emerald-500/5">
            <div className="h-10 w-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-5 group-hover:scale-110 transition-transform">
              <Flame className="h-5 w-5" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">2. The Griller & AI Assessment Arena</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Defend your real Project Vault code against Staff Engineers, Pragmatic Leads, and EM personas. Plus, simulate Capgemini&apos;s authoritative 6-stage AI coding assessment with seeded defect reviews.
            </p>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Live Project Defense simulation with 10-point scoring</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Capgemini Proctored Exam Console with prompt-bypass guards</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Company War Room dossiers with high-signal reverse questions</span>
              </li>
            </ul>
          </div>

          {/* Engine 3: Problem Solving Roadmaps */}
          <div className="p-7 rounded-3xl border border-slate-800 bg-[#0B101B]/80 hover:border-emerald-500/30 transition-all group">
            <div className="h-10 w-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-5 group-hover:scale-110 transition-transform">
              <ListChecks className="h-5 w-5" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">3. Technical Sheets & Excel/CSV Importer</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Master Blind 75, Striver DSA, Operating Systems, Computer Networks, DBMS, and System Design. Drag and drop any custom spreadsheet to generate interactive revision roadmaps without consuming AI tokens.
            </p>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>5 built-in core engineering revision curricula</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Universal Excel & CSV Importer with multi-column auto mapping</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Atomic topic progress meters with optimistic toggle updates</span>
              </li>
            </ul>
          </div>

          {/* Engine 4: Day Planner & Behavioral STAR */}
          <div className="p-7 rounded-3xl border border-slate-800 bg-[#0B101B]/80 hover:border-emerald-500/30 transition-all group">
            <div className="h-10 w-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-5 group-hover:scale-110 transition-transform">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">4. AI Day Planner & Execution Hub</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Generate 3 daily timebox strategies (High Velocity, Deep Work, or Balanced) to structure 45-minute coding blocks and outreach sprints. Synthesize STAR stories tailored for Engineering Managers and Principal Engineers.
            </p>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Dynamic STAR behavioral story synthesis from verified project achievements</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>1-Click Day Planner task scheduler from any sheet problem row</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Rejection autopsy logging turning drop-off causes into practice drills</span>
              </li>
            </ul>
          </div>

        </div>
      </section>

      {/* ── 15-Minute Pre-Interview Adrenaline Primer Spotlight ── */}
      <section id="primer" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-[#0B1220] via-[#090F1A] to-[#060A11] p-8 sm:p-12 relative overflow-hidden shadow-2xl">
          <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 blur-3xl pointer-events-none" />

          <div className="max-w-2xl space-y-4 relative z-10">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-2">
              <Clock className="h-4 w-4" /> 15 Minutes Before Going Live
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              The Pre-Interview Adrenaline Primer
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Don&apos;t walk into technical rounds cold. Take a timed 4-stage neurological sprint:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <p className="text-xs font-bold text-emerald-400">1. Bug Triage in 60s</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Spot race conditions & boundary errors fast</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <p className="text-xs font-bold text-teal-300">2. Big-O Reflex Blitz</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Instant time & space complexity instinct test</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <p className="text-xs font-bold text-white">3. Trade-Off Flash Justification</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Articulate architectural choices in 2 crisp sentences</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <p className="text-xs font-bold text-emerald-400">4. 4-4-4-4 Box Breathing</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Animated biofeedback halo circle for calm focus</p>
              </div>
            </div>

            <div className="pt-4">
              <Link
                href="/prep?tab=primer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2.5 text-xs sm:text-sm transition-all shadow-md shadow-emerald-500/30"
              >
                <span>Experience the 15-Minute Sprint</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Big Call To Action ── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
        <div className="rounded-3xl border border-emerald-500/30 bg-[#090F1B]/90 backdrop-blur-2xl p-10 sm:p-16 relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent pointer-events-none" />

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-4 relative z-10">
            Take Command of Your Tech Career Today.
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto text-sm sm:text-base mb-8 relative z-10">
            Join candidates mastering project defenses, tracking pipelines, and acing technical assessments.
          </p>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-500 text-slate-950 font-black px-8 py-4 text-base shadow-xl shadow-emerald-500/35 hover:scale-105 active:scale-95 transition-all relative z-10"
          >
            <span>Enter HireCompass Free</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-800/80 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <Logo size="sm" href="/" />
          <span className="text-slate-600">|</span>
          <span>© 2026 HireCompass. All rights reserved.</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-slate-400 font-mono text-[11px]">All AI Systems & Assessment Engines Operational</span>
        </div>
      </footer>

    </div>
  )
}

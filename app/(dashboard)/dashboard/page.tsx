"use client"

import React, { useState, useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import {
  Bookmark,
  Send,
  Calendar,
  TrendingUp,
  Bell,
  Plus,
  ArrowRight,
  Clock,
  Activity,
  Briefcase,
  Mail,
  Zap,
  ChevronRight,
  Target,
  Flame,
  Terminal,
  Star,
  BrainCircuit,
  ListChecks,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Download,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Opportunity,
  DashboardStats,
  ActivityItem,
  normalizeStatus,
  STATUS_CONFIG,
} from "@/types/opportunity"
import { CompanyAvatar, PriorityBadge, StatusBadge } from "@/components/ui/badge"
import { AddJobModal } from "@/components/features/kanban/add-job-modal"
import { JobDrawer } from "@/components/features/kanban/job-drawer"
import { ToastProvider } from "@/components/ui/toast"
import { GhostingRadar } from "@/components/features/dashboard/ghosting-radar"
import { SmartSuggestions } from "@/components/features/dashboard/smart-suggestions"

const EMPTY_STATS: DashboardStats = {
  totalSaved: 0,
  applicationsSent: 0,
  interviewsScheduled: 0,
  responseRate: 0,
  followUpsDue: 0,
}

const ACTIVITY_CONFIG: Record<
  string,
  { icon: React.ComponentType<{ className?: string }>; bg: string; text: string }
> = {
  JOB_ADDED: {
    icon: Briefcase,
    bg: "bg-indigo-500/10 text-indigo-400",
    text: "text-indigo-400",
  },
  STATUS_CHANGED: {
    icon: Activity,
    bg: "bg-emerald-500/10 text-emerald-400",
    text: "text-emerald-400",
  },
  EMAIL_SENT: {
    icon: Mail,
    bg: "bg-sky-500/10 text-sky-400",
    text: "text-sky-400",
  },
  INTERVIEW_SCHEDULED: {
    icon: Calendar,
    bg: "bg-violet-500/10 text-violet-400",
    text: "text-violet-400",
  },
  NOTE_ADDED: {
    icon: ListChecks,
    bg: "bg-slate-500/10 text-slate-400",
    text: "text-slate-400",
  },
}

function formatRelativeTime(ts: string | Date) {
  const diff = Date.now() - new Date(ts).getTime()
  const mins = Math.floor(diff / 60000)
  const hrs = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  if (hrs < 24) return `${hrs}h ago`
  return `${days}d ago`
}

export default function DashboardPage() {
  const [localTaskDone, setLocalTaskDone] = useState<Record<string, boolean>>({})
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null)
  const [queueTab, setQueueTab] = useState<"pipeline" | "tasks">("pipeline")

  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const r = await fetch("/api/dashboard/stats")
      if (!r.ok) return EMPTY_STATS
      return r.json()
    },
  })

  const { data: activity } = useQuery<ActivityItem[]>({
    queryKey: ["dashboard-activity"],
    queryFn: async () => {
      const r = await fetch("/api/dashboard/activity")
      if (!r.ok) return []
      return r.json()
    },
  })

  const { data: opportunities = [] } = useQuery<Opportunity[]>({
    queryKey: ["opportunities"],
    queryFn: async () => {
      const r = await fetch("/api/opportunities")
      if (!r.ok) return []
      return r.json()
    },
  })

  const { data: reminders = [] } = useQuery<any[]>({
    queryKey: ["reminders"],
    queryFn: async () => {
      const r = await fetch("/api/reminders")
      if (!r.ok) return []
      return r.json()
    },
  })

  const displayStats = stats || EMPTY_STATS
  const displayActivity = activity || []

  // Dynamic Actionable Tasks
  const tasks = useMemo(() => {
    const items: { id: string; label: string; dueLabel: string; urgency: string; done: boolean }[] = []
    const now = Date.now()

    if (reminders) {
      for (const rem of reminders) {
        const dueDate = rem.dueDate ? new Date(rem.dueDate) : null
        if (!dueDate) continue
        const daysUntil = Math.ceil((dueDate.getTime() - now) / 86400000)
        if (daysUntil > 7) continue
        const urgency = daysUntil < 0 ? "high" : daysUntil === 0 ? "high" : daysUntil <= 2 ? "medium" : "low"
        const dueLabel = daysUntil < 0 ? "Overdue" : daysUntil === 0 ? "Today" : daysUntil === 1 ? "Tomorrow" : `${daysUntil}d`
        items.push({
          id: `rem-${rem.id || rem._id}`,
          label: `${rem.company ? `[${rem.company}] ` : ""}${rem.message || rem.title || "Follow up"}`,
          dueLabel,
          urgency,
          done: localTaskDone[`rem-${rem.id || rem._id}`] || false,
        })
      }
    }

    if (opportunities) {
      const followUps = opportunities.filter((o) => {
        if (normalizeStatus(o.status) !== "APPLIED") return false
        if (!o.createdAt) return false
        const daysSince = Math.floor((now - new Date(o.createdAt).getTime()) / 86400000)
        return daysSince >= 7 && daysSince <= 30
      })

      for (const opp of followUps.slice(0, 4)) {
        const id = `followup-${opp.id}`
        items.push({
          id,
          label: `Send follow-up note to ${opp.company} (${opp.title})`,
          dueLabel: "Follow Up",
          urgency: "medium",
          done: localTaskDone[id] || false,
        })
      }
    }

    return items.slice(0, 8)
  }, [reminders, opportunities, localTaskDone])

  const toggleTask = (id: string) =>
    setLocalTaskDone((prev) => ({ ...prev, [id]: !prev[id] }))

  const completedCount = tasks.filter((t) => t.done).length
  const progressPct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0

  return (
    <ToastProvider>
      <div className="space-y-6">

        {/* ════════════════════════════════════════════════════════════════
            1. ACTION DIRECTIVE HERO STRIP (Obsidian Emerald Cockpit)
        ════════════════════════════════════════════════════════════════ */}
        <div className="relative overflow-hidden rounded-3xl border border-emerald-500/25 bg-[#0B101B]/90 p-5 md:p-6 backdrop-blur-xl shadow-xl shadow-black/60">
          {/* Subtle ambient gradient mesh */}
          <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 -mb-10 h-48 w-48 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            {/* Left: Search Directive */}
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34D399]" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                  Active Career Velocity
                </span>
                <span className="text-slate-700">•</span>
                <span className="text-xs text-slate-400">
                  {displayStats.interviewsScheduled > 0
                    ? `${displayStats.interviewsScheduled} interviews scheduled`
                    : "Ready for high-yield applications"}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Daily Mission Control
              </h1>

              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                {displayStats.followUpsDue > 0
                  ? `You have ${displayStats.followUpsDue} follow-ups due today. Keep your momentum high with focused rehearsal.`
                  : "All critical deadlines met. Run a defense drill or practice coding sheets to stay sharp."}
              </p>
            </div>

            {/* Right: Quick Action Launchpad */}
            <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap shrink-0">
              <button
                onClick={() => setAddModalOpen(true)}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold px-4 py-2 text-xs sm:text-sm shadow-lg shadow-emerald-500/25 transition-all hover:scale-[1.02] active:scale-95"
              >
                <Plus className="h-4 w-4" /> Add Opportunity
              </button>

              <Link
                href="/prep?tab=primer"
                className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 hover:bg-slate-800 hover:border-emerald-500/30 text-slate-200 px-3.5 py-2 text-xs sm:text-sm font-medium transition-all"
                title="Bug triage & Box breathing sprint"
              >
                <Clock className="h-3.5 w-3.5 text-amber-400" />
                <span>15m Primer</span>
              </Link>

              <Link
                href="/prep?tab=griller"
                className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-3.5 py-2 text-xs sm:text-sm font-medium transition-all"
                title="Interrogate your real project code with AI Staff Engineer"
              >
                <Flame className="h-3.5 w-3.5 text-emerald-400" />
                <span>The Griller</span>
              </Link>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════
            2. HIGH-DENSITY METRICS STRIP (No bulky disconnected cards)
        ════════════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            {
              label: "Saved Jobs",
              value: displayStats.totalSaved,
              sub: "pipeline leads",
              icon: Bookmark,
              color: "text-indigo-500",
              href: "/opportunities",
            },
            {
              label: "Applications",
              value: displayStats.applicationsSent,
              sub: "sent out",
              icon: Send,
              color: "text-emerald-500",
              href: "/applications",
            },
            {
              label: "Interviews",
              value: displayStats.interviewsScheduled,
              sub: "scheduled rounds",
              icon: Calendar,
              color: "text-violet-500",
              href: "/interviews",
            },
            {
              label: "Response Rate",
              value: `${displayStats.responseRate}%`,
              sub: "velocity benchmark",
              icon: TrendingUp,
              color: "text-amber-500",
              href: "/analytics",
            },
            {
              label: "Follow-ups Due",
              value: displayStats.followUpsDue,
              sub: "need outreach",
              icon: Bell,
              color: "text-rose-500",
              href: "/reminders",
            },
          ].map((stat) => {
            const Icon = stat.icon
            return (
              <Link
                key={stat.label}
                href={stat.href}
                className="group flex flex-col justify-between p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 hover:border-indigo-500/40 hover:bg-white dark:hover:bg-slate-900/70 transition-all duration-150"
              >
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{stat.label}</span>
                  <Icon className={cn("h-4 w-4 transition-transform group-hover:scale-110", stat.color)} />
                </div>

                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums tracking-tight">
                    {stat.value}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{stat.sub}</span>
                </div>
              </Link>
            )
          })}
        </div>

        {/* ════════════════════════════════════════════════════════════════
            3. TWO-COLUMN SPLIT COCKPIT (Left: Queue/Table | Right: Hubs)
        ════════════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left Column (7 of 12 cols = ~58% width): Active Applications & Tasks */}
          <div className="lg:col-span-7 space-y-6">

            {/* Queue Box with Tab Switcher */}
            <div className="rounded-2xl border border-slate-800/80 bg-[#0B101B]/90 overflow-hidden shadow-sm">
              {/* Header with Switcher */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-900/40">
                <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold">
                  <button
                    onClick={() => setQueueTab("pipeline")}
                    className={cn(
                      "px-3 py-1 rounded-lg transition-all",
                      queueTab === "pipeline"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm"
                        : "text-slate-400 hover:text-white"
                    )}
                  >
                    Active Pipeline ({opportunities.length})
                  </button>
                  <button
                    onClick={() => setQueueTab("tasks")}
                    className={cn(
                      "px-3 py-1 rounded-lg transition-all",
                      queueTab === "tasks"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm"
                        : "text-slate-400 hover:text-white"
                    )}
                  >
                    Today&apos;s Actions ({tasks.filter((t) => !t.done).length})
                  </button>
                </div>

                <Link
                  href={queueTab === "pipeline" ? "/applications" : "/planner"}
                  className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
                >
                  <span>Open Full View</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* View 1: Active Pipeline List */}
              {queueTab === "pipeline" && (
                <div className="divide-y divide-slate-800/60">
                  {opportunities.length === 0 ? (
                    <div className="py-12 px-6 text-center space-y-2">
                      <Target className="h-8 w-8 text-emerald-400 mx-auto opacity-50" />
                      <p className="text-sm font-semibold text-slate-200">No active applications tracked</p>
                      <p className="text-xs text-slate-400">
                        Add a job manually or paste a link using the Smart JD Importer.
                      </p>
                      <button
                        onClick={() => setAddModalOpen(true)}
                        className="inline-flex items-center gap-1.5 mt-2 text-xs font-bold text-emerald-400 hover:underline"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add your first job
                      </button>
                    </div>
                  ) : (
                    opportunities.slice(0, 6).map((opp) => {
                      const status = normalizeStatus(opp.status)
                      const config = STATUS_CONFIG[status] || STATUS_CONFIG.SAVED

                      return (
                        <div
                          key={opp.id}
                          className="group flex items-center justify-between p-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <div
                            onClick={() => setSelectedOpp(opp)}
                            className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                          >
                            <CompanyAvatar company={opp.company} size="sm" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                                  {opp.company}
                                </span>
                                <span
                                  className="h-1.5 w-1.5 rounded-full shrink-0"
                                  style={{ backgroundColor: config.color }}
                                />
                                <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate">
                                  {config.label}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                {opp.title}
                              </p>
                            </div>
                          </div>

                          {/* Contextual Shortcuts: Grill / Star directly */}
                          <div className="flex items-center gap-2 shrink-0">
                            {opp.deadline && (
                              <span className="hidden sm:flex items-center gap-1 text-[11px] text-slate-400 font-mono mr-1">
                                <Clock className="h-3 w-3" />
                                {new Date(opp.deadline).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                              </span>
                            )}

                            <Link
                              href={`/prep?tab=griller&company=${encodeURIComponent(opp.company)}`}
                              className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-amber-500/40 hover:text-amber-500 text-[11px] font-semibold text-slate-600 dark:text-slate-300 transition-all"
                              title="Practice interview defense questions tailored for this company"
                            >
                              <Flame className="h-3 w-3 text-amber-500" />
                              <span>Grill</span>
                            </Link>

                            <button
                              onClick={() => setSelectedOpp(opp)}
                              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              title="View details"
                            >
                              <ChevronRight className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              )}

              {/* View 2: Action Tasks Checklist */}
              {queueTab === "tasks" && (
                <div className="p-4 space-y-3">
                  {/* Progress bar */}
                  <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                    <span>Daily Completion</span>
                    <span className="font-bold text-slate-900 dark:text-white">{progressPct}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  <div className="divide-y divide-slate-800/60 pt-1">
                    {tasks.length === 0 ? (
                      <div className="py-8 text-center text-xs text-slate-400">
                        No pending tasks for today. Outstanding deadlines will show up here.
                      </div>
                    ) : (
                      tasks.map((task) => (
                        <div
                          key={task.id}
                          className="flex items-center gap-3 py-3 px-1 hover:bg-slate-800/30 transition-colors"
                        >
                          <button
                            onClick={() => toggleTask(task.id)}
                            className={cn(
                              "flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-all",
                              task.done
                                ? "border-emerald-500 bg-emerald-500 text-slate-950 font-bold"
                                : "border-slate-700 hover:border-emerald-400"
                            )}
                          >
                            {task.done && <CheckCircle2 className="h-3.5 w-3.5" />}
                          </button>

                          <span
                            className={cn(
                              "flex-1 text-xs leading-snug transition-all",
                              task.done
                                ? "line-through text-slate-500"
                                : "text-slate-200 font-medium"
                            )}
                          >
                            {task.label}
                          </span>

                          <span className="text-[10px] font-semibold text-slate-400 shrink-0 px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                            {task.dueLabel}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Smart Suggestions */}
            <SmartSuggestions />
          </div>

          {/* Right Column (5 of 12 cols = ~42% width): Feature Power Hub & Radar */}
          <div className="lg:col-span-5 space-y-6">

            {/* INTERVIEW ARENA POWER HUB */}
            <div className="rounded-2xl border border-emerald-500/25 bg-[#0B101B]/90 p-5 shadow-sm space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-emerald-400" />
                  <h2 className="font-bold text-sm text-white">Interview Arena</h2>
                </div>
                <Link
                  href="/prep"
                  className="text-xs font-semibold text-emerald-400 hover:underline"
                >
                  View All Hubs
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {/* AI Assessment Exam */}
                <Link
                  href="/assessment"
                  className="group flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-900/40 hover:border-emerald-500/40 hover:bg-slate-850 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
                      <Terminal className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white">AI Assessment Exam</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300">EXAM</span>
                      </div>
                      <p className="text-[10px] text-slate-400 truncate">Capgemini 6-stage AI coding assessment console</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-400 transition-colors" />
                </Link>

                {/* Problem Solving & DSA Sheets */}
                <Link
                  href="/prep/problem-solving"
                  className="group flex items-center justify-between p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-emerald-500/40 hover:bg-white dark:hover:bg-slate-800 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
                      <ListChecks className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">Coding Sheets & CSVs</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300">DSA</span>
                      </div>
                      <p className="text-[10px] text-slate-400 truncate">Blind 75, Striver DSA, OS, CN & custom CSVs</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-400 transition-colors" />
                </Link>

                {/* The Griller */}
                <Link
                  href="/prep?tab=griller"
                  className="group flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-900/40 hover:border-emerald-500/40 hover:bg-slate-850 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
                      <Flame className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white">The Griller Simulator</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300">AI</span>
                      </div>
                      <p className="text-[10px] text-slate-400 truncate">Staff Engineer defense drills on your real projects</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-400 transition-colors" />
                </Link>

                {/* STAR Matrix */}
                <Link
                  href="/prep?tab=star-matrix"
                  className="group flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-900/40 hover:border-emerald-500/40 hover:bg-slate-850 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-teal-500/10 flex items-center justify-center text-teal-400 shrink-0">
                      <Star className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white">STAR Story Matrix</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-teal-500/20 text-teal-300">BEHAVIORAL</span>
                      </div>
                      <p className="text-[10px] text-slate-400 truncate">Auto-extract EM & Principal behavioral stories</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-teal-400 transition-colors" />
                </Link>
              </div>
            </div>

            {/* Ghosting Radar */}
            <GhostingRadar />

            {/* Live Activity Pulse */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-violet-500" />
                  <h2 className="font-bold text-sm text-slate-900 dark:text-white">Recent Activity Pulse</h2>
                </div>
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>

              <div className="space-y-3 pt-1">
                {displayActivity.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3 text-center">No recent activity logged yet.</p>
                ) : (
                  displayActivity.slice(0, 4).map((item) => {
                    const cfg = ACTIVITY_CONFIG[item.type] || ACTIVITY_CONFIG.NOTE_ADDED
                    const Icon = cfg.icon

                    return (
                      <div key={item.id} className="flex items-start gap-2.5 text-xs">
                        <div className={cn("p-1.5 rounded-lg shrink-0 mt-0.5", cfg.bg)}>
                          <Icon className="h-3 w-3" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-slate-800 dark:text-slate-200 truncate">{item.title}</p>
                          <p className="text-[11px] text-slate-400 truncate">{item.description}</p>
                          <span className="text-[10px] text-slate-500 font-mono">{formatRelativeTime(item.timestamp)}</span>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

          </div>

        </div>

      </div>

      <AddJobModal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} />
      <JobDrawer
        opportunityId={selectedOpp?.id ?? null}
        initialData={selectedOpp ?? undefined}
        onClose={() => setSelectedOpp(null)}
      />
    </ToastProvider>
  )
}

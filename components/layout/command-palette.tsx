"use client"

import React, { useState, useEffect, useMemo, useRef } from "react"
import { useRouter } from "next/navigation"
import {
  Search,
  Briefcase,
  Terminal,
  FolderGit2,
  CalendarCheck,
  LayoutDashboard,
  BrainCircuit,
  FileText,
  BarChart3,
  Bell,
  Send,
  AlertOctagon,
  Download,
  Plus,
  Flame,
  Star,
  Target,
  Clock,
  ArrowRight,
  Sparkles,
  ListChecks,
  X,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

export interface CommandItem {
  id: string
  title: string
  description: string
  category: "Navigation" | "Interview Arena" | "Pipeline" | "Career Vault" | "Execution" | "Actions"
  icon: LucideIcon
  href?: string
  action?: () => void
  badge?: string
  keywords?: string[]
}

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
  onOpenAddJob?: () => void
}

export function CommandPalette({ isOpen, onClose, onOpenAddJob }: CommandPaletteProps) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const commands: CommandItem[] = useMemo(() => [
    // Actions
    {
      id: "action-add-job",
      title: "Add New Job Opportunity",
      description: "Log a new application with company, role, deadline & stage",
      category: "Actions",
      icon: Plus,
      badge: "Action",
      keywords: ["create", "job", "track", "new", "apply"],
      action: () => {
        onClose()
        if (onOpenAddJob) onOpenAddJob()
        else router.push("/applications?action=new")
      },
    },
    {
      id: "action-primer",
      title: "Launch 15-Minute Pre-Interview Primer",
      description: "Bug triage, Big-O reflex quizzes & Box Breathing reset",
      category: "Actions",
      icon: Clock,
      badge: "Adrenaline",
      keywords: ["sprint", "breathe", "timer", "warmup", "15min", "calm"],
      action: () => {
        onClose()
        router.push("/prep?tab=primer")
      },
    },

    // Navigation & Core
    {
      id: "nav-dashboard",
      title: "Mission Control (Dashboard)",
      description: "Today's priority directives, pipeline pulse & active focus",
      category: "Navigation",
      icon: LayoutDashboard,
      href: "/dashboard",
      keywords: ["home", "main", "overview", "pulse", "start"],
    },

    // Interview Arena
    {
      id: "prep-assessment",
      title: "AI Assessment Exam Simulator",
      description: "Full proctored Capgemini 6-stage AI coding assessment environment",
      category: "Interview Arena",
      icon: Terminal,
      badge: "EXAM",
      href: "/assessment",
      keywords: ["capgemini", "exam", "test", "proctored", "code review", "rubric"],
    },
    {
      id: "prep-sheets",
      title: "Problem Solving Sheets & Roadmaps",
      description: "Curated DSA, OS, CN, DBMS & System Design roadmaps with CSV import",
      category: "Interview Arena",
      icon: ListChecks,
      badge: "DSA",
      href: "/prep/problem-solving",
      keywords: ["dsa", "sheets", "striver", "blind75", "neetcode", "leetcode", "sql", "system design"],
    },
    {
      id: "prep-griller",
      title: "The Griller (Live Project Defense)",
      description: "AI Staff Engineer interrogates your real Project Vault code & architecture",
      category: "Interview Arena",
      icon: Flame,
      badge: "Simulator",
      href: "/prep?tab=griller",
      keywords: ["grill", "griller", "mock", "defense", "staff engineer", "interview", "questions"],
    },
    {
      id: "prep-warroom",
      title: "Company War Room & Dossier",
      description: "Tactical breakdown, round expectations & 4 high-signal reverse questions",
      category: "Interview Arena",
      icon: Target,
      badge: "Tactical",
      href: "/prep?tab=war-room",
      keywords: ["war room", "dossier", "reverse questions", "company intel", "questions to ask"],
    },
    {
      id: "prep-star",
      title: "Dynamic STAR Story Matrix",
      description: "Synthesize EM, Principal Engineer & PM behavioral interview stories",
      category: "Interview Arena",
      icon: Star,
      badge: "Behavioral",
      href: "/prep?tab=star-matrix",
      keywords: ["star", "behavioral", "stories", "em", "leadership", "amazon leadership principles"],
    },
    {
      id: "prep-remediation",
      title: "Rejection Remediation Drills",
      description: "Auto-generated recovery drills addressing drop-off patterns",
      category: "Interview Arena",
      icon: BrainCircuit,
      badge: "Recovery",
      href: "/prep?tab=remediation",
      keywords: ["remediation", "drills", "weaknesses", "anti-patterns", "feedback"],
    },

    // Pipeline
    {
      id: "pipe-applications",
      title: "Application Pipeline (Kanban Board)",
      description: "Visual stage tracking: Saved, Applied, Assessment, Interview, Offer",
      category: "Pipeline",
      icon: Briefcase,
      badge: "Kanban",
      href: "/applications",
      keywords: ["kanban", "board", "status", "pipeline", "stages", "jobs"],
    },
    {
      id: "pipe-opportunities",
      title: "All Opportunities (Table & Filter)",
      description: "High-density spreadsheet view with salary, location & priority filters",
      category: "Pipeline",
      icon: Search,
      href: "/opportunities",
      keywords: ["table", "list", "search", "filter", "salary", "remote"],
    },
    {
      id: "pipe-import",
      title: "Smart JD Importer",
      description: "Extract role metadata, skills & requirements from any job posting URL",
      category: "Pipeline",
      icon: Download,
      badge: "AI Extractor",
      href: "/import",
      keywords: ["import", "scrape", "url", "jd", "job description", "extract"],
    },
    {
      id: "pipe-outreach",
      title: "Cold Outreach Studio",
      description: "AI-generated tailored outreach messages for recruiters & founders",
      category: "Pipeline",
      icon: Send,
      badge: "CRM",
      href: "/outreach",
      keywords: ["outreach", "email", "linkedin", "cold", "networking", "recruiter"],
    },
    {
      id: "pipe-interviews",
      title: "Interview Schedule & Rounds",
      description: "Upcoming rounds, calendar timeline & preparation countdowns",
      category: "Pipeline",
      icon: Clock,
      href: "/interviews",
      keywords: ["interviews", "schedule", "calendar", "rounds", "upcoming"],
    },

    // Career Vault
    {
      id: "vault-projects",
      title: "Project Vault",
      description: "Document project architecture, technical trade-offs & debugging stories",
      category: "Career Vault",
      icon: FolderGit2,
      href: "/projects",
      keywords: ["projects", "github", "portfolio", "code", "architecture", "snippets"],
    },
    {
      id: "vault-resumes",
      title: "Resume Studio & Tailoring",
      description: "Upload CVs, check ATS match scores & generate role-specific versions",
      category: "Career Vault",
      icon: FileText,
      href: "/resumes",
      keywords: ["resumes", "cv", "ats", "documents", "tailor"],
    },

    // Execution & Insights
    {
      id: "exec-planner",
      title: "AI Day Planner",
      description: "Generate 3 daily execution strategies & timebox high-impact interview blocks",
      category: "Execution",
      icon: CalendarCheck,
      badge: "Timebox",
      href: "/planner",
      keywords: ["planner", "day plan", "timeboxing", "schedule", "sprints", "focus"],
    },
    {
      id: "exec-reminders",
      title: "Smart Deadlines & Reminders",
      description: "Never miss an OA deadline, registration date or follow-up window",
      category: "Execution",
      icon: Bell,
      href: "/reminders",
      keywords: ["reminders", "deadlines", "notifications", "alerts", "due"],
    },
    {
      id: "exec-analytics",
      title: "Search Velocity Analytics",
      description: "Conversion funnels, response velocity & pipeline progression graphs",
      category: "Execution",
      icon: BarChart3,
      href: "/analytics",
      keywords: ["analytics", "metrics", "stats", "charts", "funnel", "conversion"],
    },
    {
      id: "exec-rejected",
      title: "Rejection Tracker & Post-Mortem",
      description: "Log drop-off reasons, recruiter feedback & trigger anti-pattern recovery",
      category: "Execution",
      icon: AlertOctagon,
      href: "/rejected",
      keywords: ["rejections", "rejected", "autopsy", "post mortem", "drop off"],
    },
  ], [onClose, onOpenAddJob, router])

  // Filter commands by search query
  const filtered = useMemo(() => {
    if (!query.trim()) return commands
    const q = query.toLowerCase()
    return commands.filter((cmd) => {
      const matchTitle = cmd.title.toLowerCase().includes(q)
      const matchDesc = cmd.description.toLowerCase().includes(q)
      const matchCat = cmd.category.toLowerCase().includes(q)
      const matchKeywords = cmd.keywords?.some((k) => k.toLowerCase().includes(q))
      return matchTitle || matchDesc || matchCat || matchKeywords
    })
  }, [commands, query])

  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  useEffect(() => {
    if (isOpen) {
      setQuery("")
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [isOpen])

  // Keyboard navigation inside command palette
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setSelectedIndex((prev) => (prev < filtered.length - 1 ? prev + 1 : 0))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filtered.length - 1))
    } else if (e.key === "Enter") {
      e.preventDefault()
      const selected = filtered[selectedIndex]
      if (selected) {
        if (selected.action) {
          selected.action()
        } else if (selected.href) {
          onClose()
          router.push(selected.href)
        }
      }
    } else if (e.key === "Escape") {
      onClose()
    }
  }

  // Scroll active item into view
  useEffect(() => {
    if (listRef.current) {
      const activeEl = listRef.current.querySelector(`[data-index="${selectedIndex}"]`)
      if (activeEl) {
        activeEl.scrollIntoView({ block: "nearest" })
      }
    }
  }, [selectedIndex])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/60 dark:bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0c1220] shadow-2xl shadow-indigo-500/10 dark:shadow-black/70 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Top search bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40">
          <Search className="h-5 w-5 text-slate-400 dark:text-slate-500 mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command, feature, sheet, or action... (e.g. 'griller', 'capgemini', 'add job')"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm md:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none"
          />
          {query ? (
            <button
              onClick={() => setQuery("")}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-flex items-center gap-1 rounded bg-slate-200/60 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-500 dark:text-slate-400">
              ESC
            </kbd>
          )}
        </div>

        {/* Results list */}
        <div
          ref={listRef}
          className="max-h-[380px] sm:max-h-[440px] overflow-y-auto p-2 divide-y divide-slate-100/50 dark:divide-slate-800/40"
        >
          {filtered.length === 0 ? (
            <div className="py-12 text-center">
              <Sparkles className="h-8 w-8 text-indigo-400 mx-auto mb-2 opacity-50" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No matching tools or commands</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                Try searching for &quot;exam&quot;, &quot;griller&quot;, &quot;dsa&quot;, or &quot;import&quot;
              </p>
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === selectedIndex
              const Icon = item.icon

              return (
                <div
                  key={item.id}
                  data-index={idx}
                  onClick={() => {
                    if (item.action) {
                      item.action()
                    } else if (item.href) {
                      onClose()
                      router.push(item.href)
                    }
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5 rounded-xl cursor-pointer transition-all duration-150",
                    isSelected
                      ? "bg-indigo-50/90 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-100"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  )}
                >
                  {/* Icon */}
                  <div
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                      isSelected
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  {/* Title & Desc */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm font-semibold truncate">{item.title}</span>
                      {item.badge && (
                        <span
                          className={cn(
                            "rounded-full px-1.5 py-0.5 text-[9px] font-bold tracking-wide",
                            item.badge === "EXAM" || item.badge === "Simulator"
                              ? "bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300"
                              : "bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300"
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                      {item.description}
                    </p>
                  </div>

                  {/* Category / Action cue */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden sm:inline-block text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      {item.category}
                    </span>
                    <ArrowRight
                      className={cn(
                        "h-3.5 w-3.5 transition-transform",
                        isSelected ? "text-indigo-600 dark:text-indigo-400 translate-x-0.5" : "text-slate-300 dark:text-slate-600"
                      )}
                    />
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 dark:text-slate-500">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 font-mono text-[10px]">↑</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 font-mono text-[10px]">↓</kbd>
              navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 font-mono text-[10px]">↵</kbd>
              select
            </span>
          </div>
          <div className="text-[10px] text-indigo-500 dark:text-indigo-400 font-medium">
            HireCompass Command Omnibar
          </div>
        </div>
      </div>
    </div>
  )
}

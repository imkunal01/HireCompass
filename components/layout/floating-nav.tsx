"use client"

import React, { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Compass,
  Briefcase,
  Calendar,
  BarChart3,
  FileText,
  Settings,
  LogOut,
  FolderOpen,
  CalendarCheck,
  FolderGit2,
  Bell,
  Download,
  Send,
  AlertOctagon,
  ShieldCheck,
  BrainCircuit,
  ListChecks,
  Terminal,
  Search,
  Plus,
  LayoutGrid,
  X,
  Flame,
  Star,
  Clock,
  ChevronRight,
  Sparkles,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useUser } from "@/hooks/useUser"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Logo } from "@/components/ui/logo"
import { CommandPalette } from "./command-palette"
import { AddJobModal } from "@/components/features/kanban/add-job-modal"

interface Reminder {
  id: string
  company: string | null
  jobTitle: string | null
  message: string
  type: "DEADLINE" | "FOLLOWUP" | "INTERVIEW"
  dueAt: string
  eventDate?: string | null
  registrationDeadline?: string | null
  done: boolean
}

export function FloatingNav() {
  const pathname = usePathname()
  const router = useRouter()
  const { user } = useUser()
  const queryClient = useQueryClient()

  const [popPanelOpen, setPopPanelOpen] = useState(false)
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [addJobOpen, setAddJobOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const notifRef = useRef<HTMLDivElement>(null)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const popPanelRef = useRef<HTMLDivElement>(null)

  // Listen for global Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setCommandPaletteOpen((prev) => !prev)
      } else if (e.key === "Escape") {
        setPopPanelOpen(false)
        setNotifOpen(false)
        setUserMenuOpen(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false)
      }
      if (popPanelRef.current && !popPanelRef.current.contains(e.target as Node)) {
        const target = e.target as HTMLElement
        if (!target.closest("[data-pop-trigger]")) {
          setPopPanelOpen(false)
        }
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Reminders query
  const { data: pendingReminders = [] } = useQuery<Reminder[]>({
    queryKey: ["reminders", "pending"],
    queryFn: async () => {
      const res = await fetch("/api/reminders?status=pending")
      if (!res.ok) return []
      return res.json()
    },
    refetchInterval: 60000,
  })

  const pendingCount = React.useMemo(() => {
    return pendingReminders.filter(
      (r) => new Date(r.eventDate || r.registrationDeadline || r.dueAt) <= new Date(Date.now() + 86400000)
    ).length
  }, [pendingReminders])

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    queryClient.clear()
    router.push("/login")
    router.refresh()
  }

  // Primary Fast-Jump Pills
  const primaryPills = [
    { label: "Mission Control", href: "/dashboard", icon: Compass },
    { label: "Pipeline", href: "/applications", icon: FolderOpen },
    { label: "Prep Arena", href: "/prep", icon: Terminal, badge: "AI" },
    { label: "Vault", href: "/projects", icon: FolderGit2 },
    { label: "Execution", href: "/planner", icon: CalendarCheck },
  ]

  // Full Pop Panel Navigation Matrix
  const popEngines = [
    {
      title: "JOB PIPELINE",
      icon: Briefcase,
      color: "text-emerald-400",
      items: [
        { name: "Applications Board", href: "/applications", icon: FolderOpen, desc: "Kanban stage progression" },
        { name: "All Opportunities", href: "/opportunities", icon: Briefcase, desc: "Search & filterable spreadsheet" },
        { name: "Smart JD Importer", href: "/import", icon: Download, desc: "URL & JD text extraction", badge: "AI" },
        { name: "Cold Outreach", href: "/outreach", icon: Send, desc: "Targeted recruiter email generator" },
        { name: "Interview Schedule", href: "/interviews", icon: Calendar, desc: "Round countdowns & calendar" },
      ],
    },
    {
      title: "INTERVIEW & EXAM ARENA",
      icon: Terminal,
      color: "text-emerald-400",
      items: [
        { name: "AI Assessment Exam", href: "/assessment", icon: Terminal, desc: "Capgemini 6-stage proctored console", badge: "EXAM" },
        { name: "Coding & CS Sheets", href: "/prep/problem-solving", icon: ListChecks, desc: "DSA, OS, CN, DBMS roadmaps", badge: "DSA" },
        { name: "The Griller (Project Defense)", href: "/prep?tab=griller", icon: Flame, desc: "Staff Engineer defense drills", badge: "SIM" },
        { name: "Company War Room", href: "/prep?tab=war-room", icon: BrainCircuit, desc: "Tactical dossiers & reverse questions" },
        { name: "STAR Story Matrix", href: "/prep?tab=star-matrix", icon: Star, desc: "EM & Principal behavioral synth" },
        { name: "15-Min Pre-Interview Primer", href: "/prep?tab=primer", icon: Clock, desc: "Bug triage & Box breathing sprint" },
      ],
    },
    {
      title: "CAREER VAULT",
      icon: FolderGit2,
      color: "text-emerald-400",
      items: [
        { name: "Project Vault", href: "/projects", icon: FolderGit2, desc: "Code, trade-offs & defense snippets" },
        { name: "Resume Studio", href: "/resumes", icon: FileText, desc: "ATS scoring & tailored versions" },
      ],
    },
    {
      title: "EXECUTION & INSIGHTS",
      icon: CalendarCheck,
      color: "text-emerald-400",
      items: [
        { name: "AI Day Planner", href: "/planner", icon: CalendarCheck, desc: "3 daily timebox strategies", badge: "AI" },
        { name: "Smart Reminders", href: "/reminders", icon: Bell, desc: "Upcoming OA & follow-up alerts" },
        { name: "Search Analytics", href: "/analytics", icon: BarChart3, desc: "Conversion funnels & response velocity" },
        { name: "Rejection Autopsy", href: "/rejected", icon: AlertOctagon, desc: "Drop-off causes & recovery drills" },
        { name: "Settings & Quota", href: "/settings", icon: Settings, desc: "Account preferences & API quota" },
      ],
    },
  ]

  return (
    <>
      {/* ════════════════════════════════════════════════════════════════
          FLOATING DOCK (Top Pinned Glass Island)
      ════════════════════════════════════════════════════════════════ */}
      <header className="fixed top-3 left-0 right-0 z-40 mx-auto w-[96%] max-w-7xl pointer-events-none">
        <div className="pointer-events-auto flex items-center justify-between gap-2 md:gap-3 rounded-2xl md:rounded-full bg-[#080d17]/85 backdrop-blur-2xl border border-emerald-500/25 px-3 md:px-5 py-2 md:py-2.5 shadow-2xl shadow-black/80 transition-all duration-300">

          {/* Left: Brand Vector Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <Logo size="sm" href="/dashboard" />
          </div>

          {/* Center: Fast-Jump Navigation Pills (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-900/60 p-1 rounded-full border border-slate-800/80">
            {primaryPills.map((pill) => {
              const isActive =
                pill.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname === pill.href || pathname.startsWith(pill.href + "/")
              const Icon = pill.icon

              return (
                <Link
                  key={pill.href}
                  href={pill.href}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150",
                    isActive
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm"
                      : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                  )}
                >
                  <Icon className={cn("h-3.5 w-3.5", isActive ? "text-emerald-400" : "text-slate-400")} />
                  <span>{pill.label}</span>
                  {pill.badge && (
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300">
                      {pill.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Center-Right: Floating Pop Panel Trigger ("All Features / Hubs") */}
          <button
            data-pop-trigger
            onClick={() => setPopPanelOpen((prev) => !prev)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 border",
              popPanelOpen
                ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/30 font-bold"
                : "bg-slate-800/80 hover:bg-slate-750 text-slate-200 border-slate-700/80 hover:border-emerald-500/40"
            )}
            title="Pop Navigation Panel (All 4 Engines & Tools)"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Hubs</span>
            {popPanelOpen ? (
              <X className="h-3 w-3 ml-0.5" />
            ) : (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
            )}
          </button>

          {/* Right: Omnibar, Quick Action, Alerts & Avatar */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Command Omnibar Search Trigger (⌘K) */}
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="flex items-center gap-2 rounded-full border border-slate-750 bg-slate-900/80 hover:border-emerald-500/40 hover:bg-slate-800 px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 transition-all shadow-inner"
              title="Search anything or run commands (Cmd+K)"
            >
              <Search className="h-3.5 w-3.5 text-emerald-400" />
              <span className="hidden xl:inline text-slate-400">Search or jump...</span>
              <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-mono text-emerald-400/90 border border-slate-700">
                ⌘K
              </kbd>
            </button>

            {/* Quick Add Job Button */}
            <button
              onClick={() => setAddJobOpen(true)}
              className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold px-3 py-1.5 text-xs shadow-md shadow-emerald-500/25 transition-all active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Add Job</span>
            </button>

            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen((v) => !v)}
                className="relative flex h-8 w-8 items-center justify-center rounded-full border border-slate-800 bg-slate-900 text-slate-400 hover:text-white hover:border-emerald-500/40 transition-colors"
                aria-label="Action Notifications"
              >
                <Bell className="h-4 w-4" />
                {pendingCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-500 px-1 text-[9px] font-black text-slate-950 ring-2 ring-[#080d17] animate-in zoom-in">
                    {pendingCount > 9 ? "9+" : pendingCount}
                  </span>
                )}
              </button>

              {/* Reminders dropdown */}
              {notifOpen && (
                <div className="absolute right-0 top-full mt-3 w-[320px] sm:w-88 rounded-2xl border border-emerald-500/25 bg-[#0C121E] shadow-2xl shadow-black/80 z-50 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-200">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/60">
                    <div className="flex items-center gap-2">
                      <Bell className="h-4 w-4 text-emerald-400" />
                      <span className="font-bold text-white text-xs">Action Alerts</span>
                    </div>
                    <Link
                      href="/reminders"
                      onClick={() => setNotifOpen(false)}
                      className="text-[10px] font-semibold text-emerald-400 hover:underline"
                    >
                      View all
                    </Link>
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/60 p-1">
                    {pendingReminders.length === 0 ? (
                      <div className="py-8 text-center text-xs text-slate-400">
                        All deadlines clear! No urgent alerts.
                      </div>
                    ) : (
                      pendingReminders.slice(0, 5).map((r) => (
                        <Link
                          key={r.id}
                          href="/reminders"
                          onClick={() => setNotifOpen(false)}
                          className="flex items-start gap-2.5 p-3 rounded-xl hover:bg-slate-850/60 transition-colors"
                        >
                          <span className="h-2 w-2 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-white truncate">{r.company || r.message}</p>
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">{r.jobTitle || r.message}</p>
                            <span className="text-[10px] font-mono text-emerald-400 mt-1 inline-block">
                              Due: {new Date(r.dueAt).toLocaleDateString()}
                            </span>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Mini Avatar & Popover */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 font-bold text-white text-xs shadow-md shadow-emerald-500/20 ring-1 ring-emerald-400/40"
              >
                {user?.name?.[0]?.toUpperCase() || "U"}
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-3 w-56 rounded-2xl border border-slate-800 bg-[#0C121E] shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150 space-y-1">
                  <div className="px-3 py-2 border-b border-slate-800/80 mb-1">
                    <p className="text-xs font-bold text-white truncate">{user?.name || "Candidate"}</p>
                    <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
                  </div>

                  <Link
                    href="/settings"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  >
                    <Settings className="h-3.5 w-3.5 text-slate-400" />
                    <span>Settings & Profile</span>
                  </Link>

                  {user?.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-rose-300 hover:text-white hover:bg-rose-950/40 transition-colors"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-rose-400" />
                      <span>Admin Console</span>
                    </Link>
                  )}

                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-rose-400 hover:bg-rose-950/30 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>

          </div>

        </div>
      </header>

      {/* ════════════════════════════════════════════════════════════════
          FLOATING POP NAVIGATION PANEL (All 4 Engines & Hubs Matrix)
      ════════════════════════════════════════════════════════════════ */}
      {popPanelOpen && (
        <div
          ref={popPanelRef}
          className="fixed top-20 left-0 right-0 z-40 mx-auto w-[96%] max-w-6xl rounded-3xl border border-emerald-500/30 bg-[#090E18]/95 backdrop-blur-2xl shadow-2xl shadow-black/90 p-5 md:p-7 animate-in fade-in zoom-in-95 duration-200 overflow-hidden"
        >
          {/* Ambient background glow inside panel */}
          <div className="absolute top-0 right-1/4 -mt-16 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

          {/* Panel Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <LayoutGrid className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">
                  HireCompass Navigation Hubs
                </h3>
                <p className="text-xs text-slate-400">
                  Every feature and tool across the candidate lifecycle in one place
                </p>
              </div>
            </div>

            <button
              onClick={() => setPopPanelOpen(false)}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* 4 Semantic Engines Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {popEngines.map((engine) => {
              const EngineIcon = engine.icon

              return (
                <div key={engine.title} className="space-y-3">
                  <div className="flex items-center gap-2 pb-1.5 border-b border-slate-800/80">
                    <EngineIcon className={cn("h-4 w-4", engine.color)} />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                      {engine.title}
                    </span>
                  </div>

                  <div className="space-y-1">
                    {engine.items.map((item) => {
                      const isActive = pathname === item.href
                      const ItemIcon = item.icon

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setPopPanelOpen(false)}
                          className={cn(
                            "group flex items-start gap-2.5 p-2 rounded-xl transition-all",
                            isActive
                              ? "bg-emerald-500/15 border border-emerald-500/30 text-white"
                              : "hover:bg-slate-800/60 text-slate-300 hover:text-white"
                          )}
                        >
                          <ItemIcon className={cn("h-4 w-4 mt-0.5 shrink-0 transition-colors", isActive ? "text-emerald-400" : "text-slate-400 group-hover:text-emerald-400")} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold truncate">{item.name}</span>
                              {item.badge && (
                                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 truncate mt-0.5">{item.desc}</p>
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Bottom Shortcuts Strip */}
          <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-emerald-400">⌘K</kbd>
                Omnibar search
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px]">ESC</kbd>
                Close panel
              </span>
            </div>
            <Link
              href="/prep?tab=primer"
              onClick={() => setPopPanelOpen(false)}
              className="inline-flex items-center gap-1.5 text-emerald-400 hover:underline font-semibold"
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Launch 15-Minute Pre-Interview Adrenaline Primer →</span>
            </Link>
          </div>
        </div>
      )}

      {/* Global Modals */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onOpenAddJob={() => setAddJobOpen(true)}
      />

      <AddJobModal
        isOpen={addJobOpen}
        onClose={() => setAddJobOpen(false)}
      />
    </>
  )
}

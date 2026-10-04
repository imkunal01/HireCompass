"use client"

import React, { useState, useRef, useEffect } from "react"
import { usePathname } from "next/navigation"
import {
  Search,
  Bell,
  Sparkles,
  ChevronDown,
  Menu,
  Calendar,
  Clock,
  CheckCircle,
  X,
  BellOff,
  BellRing,
  Sun,
  Moon,
  Plus,
  Compass,
  Briefcase,
  Terminal,
  FolderGit2,
  Activity,
  Layers,
  ChevronRight,
  Flame,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useUser } from "@/hooks/useUser"
import { useStore } from "@/hooks/useStore"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"
import { useTheme } from "next-themes"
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

function getUrgencyLevel(r: Reminder): "critical" | "high" | "medium" | "low" {
  const now = Date.now()
  const checkDate = r.eventDate || r.registrationDeadline || r.dueAt
  const diff = new Date(checkDate).getTime() - now
  if (diff < 0) return "critical"
  if (diff <= 5 * 3600000) return "critical"
  if (diff <= 24 * 3600000) return "high"
  if (diff <= 72 * 3600000) return "medium"
  return "low"
}

function getTimeLabel(dateStr: string): string {
  const diff = new Date(dateStr).getTime() - Date.now()
  if (diff < 0) return "OVERDUE"
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (minutes < 60) return `${minutes}m left`
  if (hours < 24) return `${hours}h left`
  return `${days}d left`
}

const URGENCY_STYLE = {
  critical: { dot: "bg-rose-500 animate-pulse", text: "text-rose-600 dark:text-rose-400", badge: "bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800" },
  high:     { dot: "bg-orange-500",              text: "text-orange-600 dark:text-orange-400", badge: "bg-orange-100 dark:bg-orange-950/80 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800" },
  medium:   { dot: "bg-yellow-500",              text: "text-yellow-600 dark:text-yellow-400", badge: "bg-yellow-100 dark:bg-yellow-950/80 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800" },
  low:      { dot: "bg-blue-400",                text: "text-blue-500 dark:text-blue-400",   badge: "bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-300 border-blue-200 dark:border-blue-800" },
}

function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="h-8 w-8 rounded-lg bg-slate-100/50 dark:bg-slate-800/50 animate-pulse" />
    )
  }

  const isDark = (theme === "dark" || resolvedTheme === "dark")

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:bg-white dark:hover:bg-slate-700 transition-all duration-150 shadow-sm"
      aria-label="Toggle theme"
      title={isDark ? "Switch to Light mode" : "Switch to Dark mode"}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-amber-400 transition-transform duration-200 rotate-0 hover:rotate-45" />
      ) : (
        <Moon className="h-4 w-4 text-indigo-600 transition-transform duration-200 rotate-0 hover:-rotate-12" />
      )}
    </button>
  )
}

function NotificationDropdown({ onClose }: { onClose: () => void }) {
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | "unsupported">("default")
  const [isClearing, setIsClearing] = useState(false)
  const queryClient = useQueryClient()
  
  const { data: reminders = [] } = useQuery<Reminder[]>({
    queryKey: ["reminders", "pending"],
    queryFn: async () => {
      const res = await fetch("/api/reminders?status=pending")
      return res.ok ? res.json() : []
    },
  })

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifPermission("unsupported")
    } else {
      setNotifPermission(Notification.permission)
    }
  }, [])

  const requestPermission = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return
    const perm = await Notification.requestPermission()
    setNotifPermission(perm)
    if (perm === "granted") {
      new Notification("🔔 HireCompass Notifications Enabled!", {
        body: "You'll now receive alerts for upcoming events and deadlines.",
        icon: "/logo.png",
      })
    }
  }

  const handleClearAll = async () => {
    if (reminders.length === 0) return
    setIsClearing(true)
    try {
      await Promise.all(
        reminders.map((r) =>
          fetch(`/api/reminders/${r.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ done: true }),
          })
        )
      )
      await queryClient.invalidateQueries({ queryKey: ["reminders"] })
    } finally {
      setIsClearing(false)
    }
  }

  const sorted = [...reminders]
    .sort((a, b) => {
      const aDate = a.eventDate || a.registrationDeadline || a.dueAt
      const bDate = b.eventDate || b.registrationDeadline || b.dueAt
      return new Date(aDate).getTime() - new Date(bDate).getTime()
    })
    .slice(0, 6)

  return (
    <div className="absolute right-0 top-full mt-2 w-[340px] sm:w-96 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1220] shadow-2xl shadow-slate-900/10 dark:shadow-black/70 z-50 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-200">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Action Alerts</span>
          {reminders.length > 0 && (
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
              {reminders.length > 9 ? "9+" : reminders.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {reminders.length > 0 && (
            <button
              onClick={handleClearAll}
              disabled={isClearing}
              className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 px-2 py-1 rounded-md transition-colors disabled:opacity-50 flex items-center gap-1"
            >
              {isClearing && <Loader2 className="h-3 w-3 animate-spin" />}
              Clear all
            </button>
          )}
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-all">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Permission request if needed */}
      {notifPermission === "default" && (
        <div className="px-4 py-2.5 bg-indigo-50 dark:bg-indigo-950/50 border-b border-indigo-100 dark:border-indigo-900/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BellRing className="h-4 w-4 text-indigo-500 dark:text-indigo-400 flex-shrink-0" />
            <p className="text-xs text-indigo-700 dark:text-indigo-300 font-medium">Enable browser deadline alerts</p>
          </div>
          <button
            onClick={requestPermission}
            className="text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-2.5 py-1 rounded-lg transition-colors flex-shrink-0"
          >
            Enable
          </button>
        </div>
      )}

      {/* Reminders list */}
      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
        {sorted.length === 0 ? (
          <div className="py-10 text-center">
            <CheckCircle className="h-8 w-8 text-emerald-400 mx-auto mb-2 opacity-60" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">All caught up!</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">No pending deadlines or follow-ups</p>
          </div>
        ) : (
          sorted.map((r) => {
            const urgency = getUrgencyLevel(r)
            const style = URGENCY_STYLE[urgency]
            const displayDate = r.eventDate || r.registrationDeadline || r.dueAt
            const label = r.eventDate ? "Event" : r.registrationDeadline ? "Registration" : "Due"
            return (
              <a
                key={r.id}
                href="/reminders"
                onClick={onClose}
                className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors group"
              >
                <div className={cn("mt-1.5 h-2 w-2 rounded-full flex-shrink-0", style.dot)} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {r.company ? `${r.company}` : r.message}
                  </p>
                  {r.company && (r.jobTitle || r.message) && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{r.jobTitle || r.message}</p>
                  )}
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-slate-400">{label}:</span>
                    <span className={cn("text-[10px] font-bold", style.text)}>{getTimeLabel(displayDate)}</span>
                  </div>
                </div>
                <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded-full border flex-shrink-0 mt-1", style.badge)}>
                  {urgency === "critical" ? "URGENT" : urgency === "high" ? "TODAY" : urgency === "medium" ? "SOON" : "UPCOMING"}
                </span>
              </a>
            )
          })
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-center">
        <a
          href="/reminders"
          onClick={onClose}
          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
        >
          View all deadlines & reminders →
        </a>
      </div>
    </div>
  )
}

export default function Navbar() {
  const pathname = usePathname()
  const { user } = useUser()
  const { sidebarOpen, toggleSidebar } = useStore()
  const [notifOpen, setNotifOpen] = useState(false)
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [addJobOpen, setAddJobOpen] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)

  const { data: pendingReminders } = useQuery<Reminder[]>({
    queryKey: ["reminders", "pending"],
    queryFn: async () => {
      const res = await fetch("/api/reminders?status=pending")
      if (!res.ok) return []
      return res.json()
    },
    refetchInterval: 60000,
  })

  const pendingCount = React.useMemo(() => {
    return pendingReminders?.filter(
      (r) => new Date(r.eventDate || r.registrationDeadline || r.dueAt) <= new Date(Date.now() + 86400000)
    ).length ?? 0
  }, [pendingReminders])

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  // Dynamic context breadcrumb
  const getBreadcrumb = () => {
    const segments = pathname.split("/").filter(Boolean)
    if (!segments.length || segments[0] === "dashboard") {
      return { domain: "HireCompass", page: "Mission Control", icon: Compass }
    }
    const root = segments[0]
    switch (root) {
      case "applications":
        return { domain: "Pipeline", page: "Applications Board", icon: Briefcase }
      case "opportunities":
        return { domain: "Pipeline", page: "All Opportunities", icon: Briefcase }
      case "import":
        return { domain: "Pipeline", page: "Smart JD Importer", icon: Briefcase }
      case "outreach":
        return { domain: "Pipeline", page: "Cold Outreach", icon: Briefcase }
      case "interviews":
        return { domain: "Pipeline", page: "Interview Schedule", icon: Calendar }
      case "assessment":
        return { domain: "Exam Arena", page: "AI Coding Assessment", icon: Terminal }
      case "prep":
        if (segments[1] === "problem-solving") {
          return { domain: "Prep Arena", page: "Coding & CS Sheets", icon: Terminal }
        }
        return { domain: "Prep Arena", page: "Interview Prep Hub", icon: Terminal }
      case "projects":
        return { domain: "Career Vault", page: "Project Vault", icon: FolderGit2 }
      case "resumes":
        return { domain: "Career Vault", page: "Resume Studio", icon: FolderGit2 }
      case "planner":
        return { domain: "Execution", page: "Day Planner", icon: Activity }
      case "reminders":
        return { domain: "Execution", page: "Smart Reminders", icon: Activity }
      case "analytics":
        return { domain: "Execution", page: "Search Analytics", icon: Activity }
      case "rejected":
        return { domain: "Execution", page: "Rejection Autopsy", icon: Activity }
      case "settings":
        return { domain: "System", page: "Settings & Quota", icon: Layers }
      default:
        return {
          domain: "Workspace",
          page: root.charAt(0).toUpperCase() + root.slice(1),
          icon: Compass,
        }
    }
  }

  const breadcrumb = getBreadcrumb()
  const BreadcrumbIcon = breadcrumb.icon

  return (
    <>
      <header
        className={cn(
          "fixed top-0 right-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#070B12]/80 px-4 md:px-6 backdrop-blur-xl transition-all duration-300 ease-in-out",
          "left-0",
          sidebarOpen ? "md:left-64" : "md:left-[72px]"
        )}
      >
        {/* Left: Mobile hamburger + Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={toggleSidebar}
            className="md:hidden flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
            aria-label="Toggle navigation menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* Modern Breadcrumb */}
          <div className="flex items-center gap-2 min-w-0 text-xs sm:text-sm">
            <span className="text-slate-400 dark:text-slate-500 font-medium truncate hidden sm:inline-block">
              {breadcrumb.domain}
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600 shrink-0 hidden sm:inline-block" />
            <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white truncate">
              <BreadcrumbIcon className="h-4 w-4 text-indigo-500 shrink-0" />
              <span className="truncate">{breadcrumb.page}</span>
            </div>
          </div>
        </div>

        {/* Center / Right: Omnibar Trigger & Quick Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Omnibar / Command search trigger */}
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="hidden sm:flex items-center gap-3 rounded-full border border-slate-200/80 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60 px-3.5 py-1.5 text-xs text-slate-500 dark:text-slate-400 hover:border-indigo-500/50 hover:bg-white dark:hover:bg-slate-850 hover:text-slate-800 dark:hover:text-slate-200 transition-all shadow-inner w-56 lg:w-72"
          >
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <span className="flex-1 text-left truncate">Search or run command...</span>
            <kbd className="rounded bg-slate-200/60 dark:bg-slate-800 px-1.5 py-0.5 text-[9px] font-mono text-slate-400 border border-slate-300/40 dark:border-slate-700/50">
              ⌘K
            </kbd>
          </button>

          {/* Quick Add Job Button */}
          <button
            onClick={() => setAddJobOpen(true)}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 text-xs font-semibold shadow-sm shadow-indigo-600/30 transition-all duration-150 shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Add Job</span>
          </button>

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setNotifOpen((v) => !v)}
              className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white dark:ring-[#070B12] animate-in zoom-in">
                  {pendingCount > 9 ? "9+" : pendingCount}
                </span>
              )}
            </button>

            {notifOpen && <NotificationDropdown onClose={() => setNotifOpen(false)} />}
          </div>

          <div className="h-4 w-px bg-slate-200 dark:border-slate-800" />

          {/* User Avatar Mini */}
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 font-bold text-white text-xs shadow-sm">
              {user?.name?.[0]?.toUpperCase() || "U"}
            </div>
          </div>
        </div>
      </header>

      {/* Global Modals triggered from Navbar */}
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

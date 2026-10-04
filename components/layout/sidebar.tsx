"use client"

import React, { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useStore } from "@/hooks/useStore"
import { cn } from "@/lib/utils"
import {
  Compass,
  Briefcase,
  Calendar,
  BarChart3,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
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
  Sparkles,
  ChevronDown,
  Layers,
  type LucideIcon,
} from "lucide-react"
import { useUser } from "@/hooks/useUser"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { CommandPalette } from "./command-palette"

interface NavItem {
  name: string
  href: string
  icon: LucideIcon
  badge?: string
  badgeVariant?: "ai" | "new" | "exam"
}

interface NavSection {
  title: string
  icon?: LucideIcon
  items: NavItem[]
}

export default function Sidebar() {
  const pathname = usePathname()
  const { sidebarOpen, toggleSidebar } = useStore()
  const { user } = useUser()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)

  // Listen for global Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setCommandPaletteOpen((prev) => !prev)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    queryClient.clear()
    router.push("/login")
    router.refresh()
  }

  // Close sidebar on mobile when navigating
  const handleNavClick = useCallback(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      useStore.getState().toggleSidebar()
    }
  }, [])

  // Structured workflow navigation domains
  const navSections: NavSection[] = [
    {
      title: "PIPELINE & TRACKING",
      items: [
        { name: "Applications Board", href: "/applications", icon: FolderOpen },
        { name: "All Opportunities",   href: "/opportunities", icon: Briefcase },
        { name: "Smart JD Importer",   href: "/import",        icon: Download, badge: "AI", badgeVariant: "ai" },
        { name: "Cold Outreach",       href: "/outreach",      icon: Send },
        { name: "Interviews",          href: "/interviews",    icon: Calendar },
      ],
    },
    {
      title: "PREP & ASSESSMENT",
      items: [
        { name: "AI Coding Exam",      href: "/assessment",           icon: Terminal,     badge: "EXAM", badgeVariant: "exam" },
        { name: "Coding & CS Sheets",  href: "/prep/problem-solving", icon: ListChecks,   badge: "DSA",  badgeVariant: "new" },
        { name: "Interview Prep Hub",  href: "/prep",                 icon: BrainCircuit, badge: "AI",   badgeVariant: "ai" },
      ],
    },
    {
      title: "CAREER VAULT",
      items: [
        { name: "Project Vault", href: "/projects", icon: FolderGit2 },
        { name: "Resume Studio", href: "/resumes",  icon: FileText },
      ],
    },
    {
      title: "EXECUTION & INSIGHTS",
      items: [
        { name: "Day Planner",        href: "/planner",   icon: CalendarCheck, badge: "AI", badgeVariant: "ai" },
        { name: "Smart Reminders",    href: "/reminders", icon: Bell },
        { name: "Search Analytics",   href: "/analytics", icon: BarChart3 },
        { name: "Rejection Autopsy",  href: "/rejected",  icon: AlertOctagon },
      ],
    },
  ]

  return (
    <>
      <aside
        className={cn(
          "fixed z-40 flex flex-col bg-slate-900/95 dark:bg-[#070B12]/95 backdrop-blur-2xl border-r border-slate-800/70 text-slate-300",
          "transition-all duration-300 ease-in-out",
          // Modern full-height rail layout
          "top-0 bottom-0 left-0",
          !sidebarOpen ? "-translate-x-full md:translate-x-0 md:w-[72px]" : "translate-x-0 w-72 md:w-64"
        )}
      >
        {/* ── Brand Header ── */}
        <div
          className={cn(
            "relative flex h-16 shrink-0 items-center justify-between border-b border-slate-800/80 px-4",
            "overflow-hidden"
          )}
        >
          {/* Subtle gradient accent behind logo */}
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-transparent pointer-events-none" />

          <Link href="/dashboard" className="relative flex items-center gap-3 min-w-0">
            {/* Logo icon */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl overflow-hidden shadow-lg shadow-indigo-500/20 bg-gradient-to-br from-indigo-600 to-violet-700 border border-indigo-400/30">
              <Image src="/logo.png" alt="HireCompass Logo" width={36} height={36} className="object-cover" />
            </div>

            {sidebarOpen && (
              <div className="flex flex-col min-w-0 animate-fade-in">
                <span className="font-black text-base tracking-tight text-white leading-tight">
                  HireCompass
                </span>
                <span className="text-[10px] font-semibold text-indigo-400 tracking-wider uppercase leading-tight">
                  Career OS
                </span>
              </div>
            )}
          </Link>

          {/* Toggle button */}
          <button
            onClick={toggleSidebar}
            className={cn(
              "relative hidden md:flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
              "border border-slate-700/80 bg-slate-800/80 text-slate-400",
              "hover:text-white hover:border-indigo-500/50 hover:bg-slate-700",
              "transition-all duration-150 shadow-sm"
            )}
            title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            {sidebarOpen ? <ChevronLeft className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          </button>
        </div>

        {/* ── Quick Omnibar Launcher (⌘K) ── */}
        <div className="px-3 pt-3 pb-1">
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className={cn(
              "w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium",
              "bg-slate-800/50 hover:bg-slate-800 border border-slate-750/70 hover:border-indigo-500/40 text-slate-400 hover:text-slate-200 transition-all shadow-inner",
              !sidebarOpen && "justify-center px-0"
            )}
            title="Search anything or run commands (Cmd+K)"
          >
            <Search className="h-4 w-4 text-indigo-400 shrink-0" />
            {sidebarOpen ? (
              <>
                <span className="flex-1 text-left truncate text-slate-400">Search or jump...</span>
                <kbd className="rounded bg-slate-700/60 px-1.5 py-0.5 text-[9px] font-mono text-slate-400 border border-slate-600/40">
                  ⌘K
                </kbd>
              </>
            ) : null}
          </button>
        </div>

        {/* ── Navigation Tree ── */}
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
          {/* Mission Control / Dashboard (Primary item) */}
          <div className="space-y-0.5">
            <Link
              href="/dashboard"
              onClick={handleNavClick}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-150 min-h-[40px]",
                pathname === "/dashboard"
                  ? "text-white bg-indigo-600 shadow-md shadow-indigo-600/30 font-bold"
                  : "text-slate-300 hover:text-white hover:bg-slate-800/60",
                !sidebarOpen && "justify-center px-2"
              )}
            >
              <Compass
                className={cn(
                  "h-4.5 w-4.5 shrink-0 transition-transform duration-150 group-hover:scale-110",
                  pathname === "/dashboard" ? "text-white" : "text-indigo-400"
                )}
              />
              {sidebarOpen && <span className="flex-1 truncate">Mission Control</span>}

              {/* Tooltip when collapsed */}
              {!sidebarOpen && (
                <div className="absolute left-16 z-50 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 hidden md:block shadow-xl text-xs font-semibold text-white whitespace-nowrap pointer-events-none opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-150">
                  Mission Control
                </div>
              )}
            </Link>
          </div>

          {/* Workflow Sections */}
          {navSections.map((section) => (
            <div key={section.title} className="space-y-1">
              {sidebarOpen && (
                <div className="px-3 pt-2 pb-1 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  {section.title}
                </div>
              )}
              {!sidebarOpen && <div className="my-2 border-t border-slate-800" />}

              {section.items.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"))
                const Icon = item.icon

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={handleNavClick}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-150 min-h-[38px]",
                      isActive
                        ? "text-indigo-400 bg-indigo-950/50 border border-indigo-500/30 shadow-sm font-semibold"
                        : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/50",
                      !sidebarOpen && "justify-center px-2"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0 transition-colors",
                        isActive ? "text-indigo-400" : "text-slate-400 group-hover:text-slate-200"
                      )}
                    />

                    {sidebarOpen && <span className="flex-1 truncate">{item.name}</span>}

                    {sidebarOpen && item.badge && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider",
                          item.badgeVariant === "exam"
                            ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                            : item.badgeVariant === "ai"
                            ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                            : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}

                    {/* Tooltip when collapsed */}
                    {!sidebarOpen && (
                      <div className="absolute left-16 z-50 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 hidden md:block shadow-xl text-xs font-semibold text-white whitespace-nowrap pointer-events-none opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-150">
                        {item.name}
                        {item.badge && (
                          <span className="ml-1.5 rounded-full px-1 py-0.2 text-[9px] font-bold bg-indigo-500/20 text-indigo-300">
                            {item.badge}
                          </span>
                        )}
                      </div>
                    )}
                  </Link>
                )
              })}
            </div>
          ))}

          {/* Admin Panel (if admin) */}
          {user?.role === "admin" && (
            <div className="space-y-1 pt-2">
              {sidebarOpen && (
                <div className="px-3 pt-2 pb-1 text-[10px] font-bold tracking-wider text-rose-400 uppercase">
                  ADMINISTRATION
                </div>
              )}
              <Link
                href="/admin"
                onClick={handleNavClick}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-150",
                  pathname.startsWith("/admin")
                    ? "text-rose-400 bg-rose-950/40 border border-rose-500/30 font-semibold"
                    : "text-slate-400 hover:text-rose-300 hover:bg-slate-800/50",
                  !sidebarOpen && "justify-center px-2"
                )}
              >
                <ShieldCheck className="h-4 w-4 shrink-0 text-rose-400" />
                {sidebarOpen && <span className="flex-1 truncate">Admin Panel</span>}
              </Link>
            </div>
          )}
        </nav>

        {/* ── User & Settings Footer ── */}
        <div className="shrink-0 p-3 border-t border-slate-800/80 space-y-1">
          {/* Settings link */}
          <Link
            href="/settings"
            onClick={handleNavClick}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-all",
              pathname === "/settings" && "text-white bg-slate-800 font-semibold",
              !sidebarOpen && "justify-center px-2"
            )}
            title="Settings & Quota"
          >
            <Settings className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-slate-200" />
            {sidebarOpen && <span className="flex-1 truncate">Settings & Profile</span>}
          </Link>

          {/* User mini profile */}
          {user && sidebarOpen && (
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-800/50 border border-slate-750">
              <div className="h-7 w-7 shrink-0 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center font-bold text-white text-xs shadow-sm">
                {user.name?.[0]?.toUpperCase() || "U"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-white truncate">{user.name || "User"}</p>
                <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
              </div>
              <button
                onClick={handleSignOut}
                className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-700/60 transition-colors"
                title="Sign Out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Collapsed logout */}
          {user && !sidebarOpen && (
            <button
              onClick={handleSignOut}
              className="flex w-full justify-center p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </aside>

      {/* Global Command Palette Modal */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />
    </>
  )
}

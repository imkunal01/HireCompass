"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Columns,
  ListFilter,
  Download,
  Send,
  Calendar,
  Plus,
  RefreshCw,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface PipelineNavProps {
  onAddJob?: () => void
  onRefresh?: () => void
  isRefreshing?: boolean
}

export function PipelineNav({ onAddJob, onRefresh, isRefreshing }: PipelineNavProps) {
  const pathname = usePathname()

  const tabs = [
    {
      label: "Kanban Board",
      href: "/applications",
      icon: Columns,
      badge: "Pipeline",
    },
    {
      label: "Table & Filters",
      href: "/opportunities",
      icon: ListFilter,
      badge: "All Leads",
    },
    {
      label: "Smart JD Importer",
      href: "/import",
      icon: Download,
      badge: "AI",
    },
    {
      label: "Cold Outreach",
      href: "/outreach",
      icon: Send,
    },
    {
      label: "Interviews",
      href: "/interviews",
      icon: Calendar,
    },
  ]

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">
              Pipeline Studio
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Centralized Job Tracking, Sourcing & Network Outreach
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-0.5">
            Opportunity Pipeline
          </h1>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2.5">
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
              title="Refresh data"
            >
              <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin text-indigo-500")} />
            </button>
          )}

          {onAddJob && (
            <button
              onClick={onAddJob}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-2 text-xs sm:text-sm font-semibold shadow-md shadow-indigo-600/30 transition-all active:scale-95"
            >
              <Plus className="h-4 w-4" />
              <span>Add Opportunity</span>
            </button>
          )}
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href || pathname.startsWith(tab.href + "/")
          const Icon = tab.icon

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all",
                isActive
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/40"
              )}
            >
              <Icon className={cn("h-3.5 w-3.5", isActive ? "text-indigo-500" : "text-slate-400")} />
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={cn(
                    "text-[9px] font-bold px-1.5 py-0.2 rounded-full",
                    isActive
                      ? "bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300"
                      : "bg-slate-200/60 dark:bg-slate-800 text-slate-500"
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </Link>
          )
        })}
      </div>
    </div>
  )
}

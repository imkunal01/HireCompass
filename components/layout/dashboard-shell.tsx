"use client"

import React from "react"
import { usePathname } from "next/navigation"
import { FloatingNav } from "./floating-nav"
import NotificationInitializer from "@/components/ui/notification-initializer"
import AgentChat from "@/components/features/agent/agent-chat"

interface DashboardShellProps {
  children: React.ReactNode
}

export default function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname()
  const isAssessmentRoute = pathname?.startsWith("/assessment")

  return (
    <div className="relative min-h-[100dvh] flex flex-col bg-[#070B11] text-slate-100 font-sans selection:bg-emerald-500/30 overflow-x-hidden transition-colors duration-200">
      {/* Ambient background glow accents */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-emerald-500/8 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="fixed bottom-0 right-0 w-[500px] h-[300px] bg-teal-500/5 blur-[100px] rounded-full pointer-events-none -z-10" />

      {/* Floating Dynamic Navigation Dock & Pop Panel */}
      <FloatingNav />

      {/* Full-Width Workspace Canvas (No Primitive Sidebar Blocking Space) */}
      <main className="flex-1 w-full overflow-y-auto overflow-x-hidden pt-20 sm:pt-24 pb-14">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 min-h-[calc(100dvh-6rem)] animate-in fade-in duration-300">
          {children}
        </div>
      </main>

      {/* Notification background checker */}
      <NotificationInitializer />

      {/* AI Agent Chatbot — strictly hidden on assessment routes for test integrity */}
      {!isAssessmentRoute && <AgentChat />}
    </div>
  )
}

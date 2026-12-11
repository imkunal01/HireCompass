"use client"

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react"
import { createPortal } from "react-dom"
import { useRouter, usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Bot,
  X,
  Send,
  Loader2,
  ChevronDown,
  Sparkles,
  BriefcaseBusiness,
  Bell,
  Calendar,
  BarChart3,
  FolderGit2,
  CheckCircle2,
  AlertCircle,
  Trash2,
  ArrowUpRight,
  Zap,
  RotateCcw,
  Lock,
  UserPlus,
  LogIn,
  Mail,
  Globe,
  FileText,
  Ghost,
  Key,
  Users,
} from "lucide-react"
import { useUser } from "@/hooks/useUser"
import { useAuthModal } from "@/components/features/auth/auth-modal"

function getVisitorId(): string {
  if (typeof window === "undefined") return "guest"
  try {
    let id = localStorage.getItem("hirecompass_visitor_id")
    if (!id) {
      id = "v_" + Math.random().toString(36).substring(2, 12) + "_" + Date.now().toString(36)
      localStorage.setItem("hirecompass_visitor_id", id)
    }
    return id
  } catch {
    return "guest_" + Date.now()
  }
}

const SWEETY_STYLE = `
  @keyframes sweet-float {
    0%, 100% { transform: translateY(0px) scale(1); }
    50% { transform: translateY(-4px) scale(1.05); }
  }
  .animate-sweet-float {
    animation: sweet-float 3s ease-in-out infinite;
  }
`;

function SweetyAvatar({ className, imageClass }: { className?: string; imageClass?: string }) {
  return (
    <div className={cn("relative overflow-hidden flex items-center justify-center shrink-0 bg-gradient-to-br from-indigo-50 to-violet-100 border border-indigo-200/50", className)}>
      <style>{SWEETY_STYLE}</style>
      <img 
        src="/sweety-avatar.png" 
        alt="Sweety" 
        className={cn("w-full h-full object-cover animate-sweet-float", imageClass)} 
      />
    </div>
  )
}

// ─── Types ────────────────────────────────────────────────────────────────────

type PersonaMode = "feisty" | "direct"

interface ActionData {
  toolName: string
  data: any
  message: string
}

interface ChatMessage {
  role: "user" | "assistant"
  content: string
  actions?: ActionData[]
  navigateTo?: string | null
  isError?: boolean
  isTyping?: boolean
}

// ─── Contextual Suggestions, Greetings & Popups ───────────────────────────────

interface SuggestionItem {
  label: string
  prompt: string
}

function getContextualSuggestions(pathname: string | null, mode: PersonaMode): SuggestionItem[] {
  const path = pathname || ""
  if (path.startsWith("/outreach")) {
    return [
      { label: "Outreach stats", prompt: "Show me my outreach stats and reply rate" },
      { label: "List campaign HRs", prompt: "List the recruiters in my outreach campaigns" },
      { label: "Preview recruiter email", prompt: "Preview an outreach email for a recruiter in my campaign" },
      { label: "Ghosting radar", prompt: "Check my ghosting radar for cold applications" },
    ]
  }
  if (path.startsWith("/interviews")) {
    return [
      { label: "Upcoming interviews", prompt: "What interviews do I have coming up?" },
      { label: "Schedule interview", prompt: "Help me schedule a new interview" },
      { label: "My projects", prompt: "List my portfolio projects so I can prep talking points" },
      { label: "Pending reminders", prompt: "What reminders are still pending?" },
    ]
  }
  if (path.startsWith("/planner") || path.startsWith("/reminders")) {
    return [
      { label: "Pending reminders", prompt: "What reminders did I forget about?" },
      { label: "Add a reminder", prompt: "Remind me tomorrow at 10 AM to follow up on my applications" },
      { label: "Upcoming interviews", prompt: "Do I have any interviews coming up?" },
      { label: "Check my stats", prompt: "Show me my job search stats" },
    ]
  }
  if (path.startsWith("/prep") || path.startsWith("/projects")) {
    return [
      { label: "My projects", prompt: "Show me my portfolio projects" },
      { label: "Upcoming interviews", prompt: "What interviews am I prepping for?" },
      { label: "Pending reminders", prompt: "Check my pending reminders" },
      { label: "Check my stats", prompt: "Show me my job search stats" },
    ]
  }
  return [
    { label: "My applications", prompt: "Show me all my active job applications" },
    {
      label: "Pending reminders",
      prompt: mode === "direct" ? "Show my pending reminders" : "What reminders did I forget about?",
    },
    {
      label: "Upcoming interviews",
      prompt: mode === "direct" ? "List my upcoming interviews" : "Do I actually have any interviews coming up?",
    },
    { label: "Check my stats", prompt: "Show me my job search stats" },
    { label: "Add a new job", prompt: "I want to add a new job to my tracker" },
    { label: "Ghosting radar", prompt: "Check my ghosting radar for cold applications" },
  ]
}

function getIntroMessage(mode: PersonaMode, pathname: string | null): ChatMessage {
  if (mode === "direct") {
    return {
      role: "assistant",
      content:
        "Ready when you are. Ask me to track applications, parse a job link, set reminders, prep interviews, or check your outreach stats.",
    }
  }
  const path = pathname || ""
  if (path.startsWith("/outreach")) {
    return {
      role: "assistant",
      content:
        "Sitting on your outreach tab? Good. Tell me which recruiter we are messaging or which campaign needs checking -- and yes, I will make you review the email before I send anything.",
    }
  }
  if (path.startsWith("/interviews")) {
    return {
      role: "assistant",
      content:
        "Checking your interviews? Let us make sure you are actually prepared instead of winging it. Want your upcoming slots, project talking points, or a prep reminder?",
    }
  }
  return {
    role: "assistant",
    content:
      "Look who showed up. What are we knocking off your job search list today -- applications, reminders, or cleaning up your pipeline?",
  }
}

function getClearedMessage(mode: PersonaMode): ChatMessage {
  return {
    role: "assistant",
    content:
      mode === "direct"
        ? "Chat cleared. What would you like to work on next?"
        : "Fine, clean slate. Try not to make a mess of it this time. What do we need to fix?",
  }
}

function getContextualPopup(pathname: string | null, localHour: number, mode: PersonaMode): string {
  if (mode === "direct") {
    return "Need to log an application, parse a job link, or check pending reminders?"
  }
  const path = pathname || ""
  const timePopups: string[] = []
  if (localHour >= 23 || localHour < 5) {
    timePopups.push(
      "Still awake? Either finish one concrete task or go get some sleep.",
      "Midnight job hunting? Make it count -- do not just doom-scroll boards."
    )
  } else if (localHour < 12) {
    timePopups.push(
      "Morning. Grab your coffee and let us actually move a few applications forward.",
      "New day, same tracker. Want to clear your pending reminders first?"
    )
  } else {
    timePopups.push(
      "Do not just stare at the dashboard. Pick one role and move it forward.",
      "Are your applications tracking themselves today, or are we getting to work?"
    )
  }

  if (path.startsWith("/outreach")) {
    timePopups.push("Staring at outreach will not get replies. Want me to draft a recruiter email?")
  } else if (path.startsWith("/applications") || path.startsWith("/opportunities")) {
    timePopups.push("Got a job link or pasted JD? Drop it here and I will log it properly.")
  } else if (path.startsWith("/interviews")) {
    timePopups.push("Want to review upcoming interviews or pull up your project talking points?")
  }

  return timePopups[Math.floor(Math.random() * timePopups.length)]
}

// ─── Markdown-lite renderer ───────────────────────────────────────────────────

function renderInlineMarkdown(
  text: string,
  onNavigate?: (path: string) => void,
  keyPrefix = "md"
): React.ReactNode[] {
  // Tokenize markdown links, inline code, bold, and italics safely
  const tokenRegex = /(\[[^\]]+\]\((?:https?:\/\/|\/)[^)\s]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g
  const parts = text.split(tokenRegex)

  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`

    // Markdown link: [label](url)
    const linkMatch = part.match(/^\[([^\]]+)\]\(((?:https?:\/\/|\/)[^)\s]+)\)$/)
    if (linkMatch) {
      const [, label, href] = linkMatch
      if (href.startsWith("/") && onNavigate) {
        return (
          <button
            key={key}
            type="button"
            onClick={() => onNavigate(href)}
            className="font-semibold text-indigo-600 dark:text-indigo-400 underline underline-offset-2 hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors"
          >
            {label}
          </button>
        )
      }
      return (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-indigo-600 dark:text-indigo-400 underline underline-offset-2 hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors"
        >
          {label}
        </a>
      )
    }

    // Inline code: `code`
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 font-mono text-[12px] border border-slate-200/80 dark:border-slate-700"
        >
          {part.slice(1, -1)}
        </code>
      )
    }

    // Bold: **text**
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={key} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      )
    }

    // Italics: *text*
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={key} className="italic text-indigo-600 dark:text-indigo-400 font-medium">
          {part.slice(1, -1)}
        </em>
      )
    }

    return <React.Fragment key={key}>{part}</React.Fragment>
  })
}

function renderMarkdown(text: string, onNavigate?: (path: string) => void) {
  const lines = text.split("\n")
  return lines.map((line, lineIdx) => {
    const bulletMatch = line.match(/^\s*[-*]\s+(.*)$/)
    if (bulletMatch) {
      return (
        <span key={`line-${lineIdx}`} className="flex items-start gap-2 mt-1">
          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 shrink-0" />
          <span className="flex-1">{renderInlineMarkdown(bulletMatch[1], onNavigate, `l${lineIdx}`)}</span>
        </span>
      )
    }
    return (
      <React.Fragment key={`line-${lineIdx}`}>
        {renderInlineMarkdown(line, onNavigate, `l${lineIdx}`)}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    )
  })
}

// ─── Action card ─────────────────────────────────────────────────────────────

const TOOL_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  list_opportunities:        BriefcaseBusiness,
  add_opportunity:           BriefcaseBusiness,
  update_opportunity_status: BriefcaseBusiness,
  delete_opportunity:        Trash2,
  scrape_job_url:            Globe,
  parse_and_add_job:         FileText,
  create_reminder:           Bell,
  list_reminders:            Bell,
  mark_reminder_done:        CheckCircle2,
  create_interview:          Calendar,
  list_interviews:           Calendar,
  get_analytics:             BarChart3,
  list_projects:             FolderGit2,
  get_ghosted_applications:  Ghost,
  draft_followup_email:      Mail,
  preview_hr_email:          Mail,
  send_hr_email:             Mail,
  list_campaign_hrs:         Users,
  list_outreach_campaigns:   Users,
  get_outreach_stats:        BarChart3,
  get_campaign_details:      Users,
  update_campaign_status:    Users,
  save_groq_api_key:         Key,
  navigate:                  ArrowUpRight,
}

function getActionHeadline(action: ActionData): string {
  const { toolName, data } = action
  if (Array.isArray(data)) {
    if (data.length === 0) return action.message || "No records found"
    const preview = data
      .slice(0, 3)
      .map((item: any) => item.company || item.companyName || item.title || item.name || item.recruiterName || item.message)
      .filter(Boolean)
      .join(", ")
    const suffix = data.length > 3 ? ` +${data.length - 3} more` : ""
    return `${data.length} item${data.length === 1 ? "" : "s"}${preview ? `: ${preview}${suffix}` : ""}`
  }
  if (data && typeof data === "object") {
    if (data.company && data.title) return `${data.company} — ${data.title}`
    if (data.company && data.role) return `${data.company} — ${data.role}`
    if (data.companyName && data.recruiterName) return `${data.recruiterName} (${data.companyName})`
    if (data.company) return data.company
    if (data.companyName) return data.companyName
    if (data.maskedKey) return `Groq Key Verified (${data.maskedKey})`
    if (data.page) return `Navigating to ${data.page}`
    if (typeof data.total === "number" && typeof data.applied === "number") {
      return `Pipeline: ${data.total} tracked · ${data.applied} applied · ${data.interviewed ?? 0} interviews`
    }
    if (typeof data.campaignCount === "number") {
      return `Outreach: ${data.sent ?? 0} sent · ${data.replied ?? 0} replied (${data.replyRate ?? 0}%)`
    }
    if (data.isGuestPreview) {
      return `Guest preview: ${toolName.replace(/_/g, " ")}`
    }
    return data.name || data.message || data.role || data.subject || toolName.replace(/_/g, " ")
  }
  return toolName.replace(/_/g, " ")
}

function ActionCard({ action, onNavigate }: { action: ActionData; onNavigate: (path: string) => void }) {
  const Icon = TOOL_ICONS[action.toolName] ?? Zap
  const isDelete = action.toolName === "delete_opportunity"
  const headline = getActionHeadline(action)
  const isObj = action.data && !Array.isArray(action.data) && typeof action.data === "object"

  return (
    <div
      className={cn(
        "mt-2 rounded-xl border px-3 py-2.5 text-xs flex items-start gap-2.5 shadow-sm transition-all duration-200",
        isDelete
          ? "border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/60"
          : "border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/40 hover:bg-indigo-50 dark:hover:bg-indigo-950/60"
      )}
    >
      <Icon className={cn("h-3.5 w-3.5 mt-0.5 shrink-0", isDelete ? "text-rose-500" : "text-indigo-500 dark:text-indigo-400")} />
      <div className="flex-1 min-w-0">
        <div className="font-medium text-slate-800 dark:text-slate-200 truncate">
          {headline}
        </div>
        {isObj && action.data.status && (
          <div className="text-slate-500 dark:text-slate-400 mt-0.5 font-medium">Status: {action.data.status}</div>
        )}
        {isObj && action.data.date && (
          <div className="text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
            {action.data.date}
            {action.data.time ? ` · ${action.data.time}` : ""}
          </div>
        )}
        {isObj && action.data.dueAt && (
          <div className="text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
            Due: {new Date(action.data.dueAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
          </div>
        )}
        {isObj && action.data.page && (
          <button
            type="button"
            onClick={() => onNavigate(action.data.page)}
            className="text-indigo-600 dark:text-indigo-400 hover:underline mt-0.5 font-semibold inline-flex items-center gap-1"
          >
            Open page <ArrowUpRight className="h-3 w-3" />
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Typing indicator ─────────────────────────────────────────────────────────

function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce"
          style={{ animationDelay: `${i * 0.15}s`, animationDuration: "0.8s" }}
        />
      ))}
    </div>
  )
}

// ─── Message bubble ───────────────────────────────────────────────────────────

function MessageBubble({
  msg,
  onNavigate,
}: {
  msg: ChatMessage
  onNavigate: (path: string) => void
}) {
  const isUser = msg.role === "user"

  if (msg.isTyping) {
    return (
      <div className="flex items-end gap-2">
        <SweetyAvatar className="w-7 h-7 rounded-full shadow-sm shadow-indigo-900/10" />
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm rounded-2xl rounded-bl-md px-3 py-2.5">
          <TypingDots />
        </div>
      </div>
    )
  }

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] bg-gradient-to-br from-indigo-500 to-violet-600 text-white rounded-2xl rounded-br-md px-3.5 py-2.5 text-sm shadow-md shadow-indigo-900/10">
          {msg.content}
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-2">
      <SweetyAvatar className="w-7 h-7 rounded-full mt-0.5 shadow-sm shadow-indigo-900/10" />
      <div className="flex-1 min-w-0">
        <div
          className={cn(
            "max-w-[90%] rounded-2xl rounded-tl-md px-3.5 py-2.5 text-sm shadow-sm",
            msg.isError
              ? "bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300"
              : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
          )}
        >
          <div className="leading-relaxed whitespace-pre-wrap break-words">{renderMarkdown(msg.content, onNavigate)}</div>
        </div>
        {msg.actions && msg.actions.length > 0 && (
          <div className="mt-1.5 max-w-[90%] space-y-1.5">
            {msg.actions.map((action, i) => (
              <ActionCard key={i} action={action} onNavigate={onNavigate} />
            ))}
          </div>
        )}
        {msg.navigateTo && (
          <button
            onClick={() => onNavigate(msg.navigateTo!)}
            className="mt-2 flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors font-semibold"
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
            Go there now
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Main Agent Chat Component ────────────────────────────────────────────────

const STORAGE_KEY = "hire-bot-history"
const PERSONA_STORAGE_KEY = "sweety_persona_mode"
const MAX_STORED  = 30   // messages kept in localStorage
const MAX_API     = 20   // messages sent to Groq per request

export default function AgentChat() {
  const router = useRouter()
  const pathname = usePathname()
  const { user } = useUser()
  const { openAuthModal } = useAuthModal()
  const isGuest = !user
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [inExamMode, setInExamMode] = useState(false)
  const [personaMode, setPersonaMode] = useState<PersonaMode>("feisty")
  const [messages, setMessages] = useState<ChatMessage[]>(() => [getIntroMessage("feisty", null)])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [hasNewMessage, setHasNewMessage] = useState(false)
  const [welcomePopup, setWelcomePopup] = useState<string | null>(null)
  const [guestUsage, setGuestUsage] = useState<{ count: number; limit: number } | null>(null)
  const [isGuestLimitReached, setIsGuestLimitReached] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const fabRef = useRef<HTMLButtonElement>(null)

  // ─── Draggable FAB Position & Touch/Mouse Handlers ──────────────────────────
  const [fabPos, setFabPos] = useState<{ x: number; y: number } | null>(null)
  const isDraggingRef = useRef(false)
  const dragStartRef = useRef<{ pointerX: number; pointerY: number; startX: number; startY: number } | null>(null)

  // Restore saved FAB position
  useEffect(() => {
    try {
      const saved = localStorage.getItem("sweety_fab_pos")
      if (saved) {
        const parsed = JSON.parse(saved)
        if (typeof parsed?.x === "number" && typeof parsed?.y === "number") {
          const btnWidth = 56
          const btnHeight = 56
          const isMobile = window.innerWidth < 640
          const bottomSafe = isMobile ? 85 : 24
          const clampedX = Math.max(12, Math.min(window.innerWidth - btnWidth - 12, parsed.x))
          const clampedY = Math.max(64, Math.min(window.innerHeight - btnHeight - bottomSafe, parsed.y))
          setFabPos({ x: clampedX, y: clampedY })
        }
      }
    } catch {}
  }, [])

  // Keep clamped to viewport on window resize
  useEffect(() => {
    const handleResize = () => {
      setFabPos((prev) => {
        if (!prev) return null
        const btnWidth = fabRef.current?.offsetWidth || 56
        const btnHeight = fabRef.current?.offsetHeight || 56
        const isMobile = window.innerWidth < 640
        const bottomSafe = isMobile ? 85 : 24
        const clampedX = Math.max(12, Math.min(window.innerWidth - btnWidth - 12, prev.x))
        const clampedY = Math.max(64, Math.min(window.innerHeight - btnHeight - bottomSafe, prev.y))
        return { x: clampedX, y: clampedY }
      })
    }
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    if (!fabRef.current) return

    const rect = fabRef.current.getBoundingClientRect()
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: rect.left,
      startY: rect.top,
    }
    isDraggingRef.current = false
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {}
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragStartRef.current) return

    const dx = e.clientX - dragStartRef.current.pointerX
    const dy = e.clientY - dragStartRef.current.pointerY
    const dist = Math.hypot(dx, dy)

    if (dist > 6) {
      isDraggingRef.current = true
    }

    if (isDraggingRef.current) {
      const btnWidth = fabRef.current?.offsetWidth || 56
      const btnHeight = fabRef.current?.offsetHeight || 56
      const isMobile = window.innerWidth < 640
      const bottomSafe = isMobile ? 85 : 20
      const minX = 12
      const maxX = Math.max(12, window.innerWidth - btnWidth - 12)
      const minY = 64
      const maxY = Math.max(minY, window.innerHeight - btnHeight - bottomSafe)

      const nextX = Math.max(minX, Math.min(maxX, dragStartRef.current.startX + dx))
      const nextY = Math.max(minY, Math.min(maxY, dragStartRef.current.startY + dy))

      setFabPos({ x: nextX, y: nextY })
    }
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {}

    dragStartRef.current = null

    if (isDraggingRef.current) {
      if (fabPos) {
        try {
          localStorage.setItem("sweety_fab_pos", JSON.stringify(fabPos))
        } catch {}
      }
      setTimeout(() => {
        isDraggingRef.current = false
      }, 60)
    }
  }

  const handleFabClick = () => {
    if (isDraggingRef.current) return
    setOpen((prev) => !prev)
  }

  // ── Load Guest Usage on Mount ─────────────────────────────────────────────
  useEffect(() => {
    if (!user) {
      try {
        const saved = localStorage.getItem("hirecompass_guest_ai_count")
        if (saved) {
          const count = parseInt(saved, 10)
          setGuestUsage({ count, limit: 10 })
          if (count >= 10) setIsGuestLimitReached(true)
        }
      } catch {}
    }
  }, [user])

  // ── Assessment / Exam Mode Guard ──────────────────────────────────────────
  useEffect(() => {
    const evaluateExamMode = () => {
      const isExam =
        pathname?.startsWith("/assessment") ||
        document.body.getAttribute("data-in-exam") === "true" ||
        document.body.classList.contains("exam-mode-active")
      setInExamMode(!!isExam)
      if (isExam) {
        setOpen(false)
        setWelcomePopup(null)
      }
    }

    evaluateExamMode()
    window.addEventListener("exam-mode-change", evaluateExamMode)
    return () => {
      window.removeEventListener("exam-mode-change", evaluateExamMode)
    }
  }, [pathname])

  // ── Load history, persona & context popup on mount ──────────────────────
  useEffect(() => {
    setMounted(true)
    let initialMode: PersonaMode = "feisty"
    try {
      const savedMode = localStorage.getItem(PERSONA_STORAGE_KEY)
      if (savedMode === "direct" || savedMode === "feisty") {
        initialMode = savedMode
        setPersonaMode(savedMode)
      }
    } catch {}

    const localHour = new Date().getHours()
    setWelcomePopup(getContextualPopup(pathname, localHour, initialMode))
    const timer = setTimeout(() => setWelcomePopup(null), 10000)

    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed: ChatMessage[] = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed)
        } else {
          setMessages([getIntroMessage(initialMode, pathname)])
        }
      } else {
        setMessages([getIntroMessage(initialMode, pathname)])
      }
    } catch {
      // Corrupt data — start fresh
      localStorage.removeItem(STORAGE_KEY)
      setMessages([getIntroMessage(initialMode, pathname)])
    }
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Close chat with Escape key for quick keyboard ergonomics
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open])

  // Auto-grow textarea height smoothly with input
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, 110)}px`
  }, [input, open])

  // ── Persist history to localStorage whenever messages change ────────────
  useEffect(() => {
    if (!mounted) return
    const toSave = messages
      .filter((m) => !m.isTyping)          // never persist the typing indicator
      .slice(-MAX_STORED)                  // keep only the last N
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
    } catch {
      // Storage full — fail silently
    }
  }, [messages, mounted])

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
      setTimeout(() => inputRef.current?.focus(), 100)
      setHasNewMessage(false)
    }
  }, [open, messages])

  useEffect(() => {
    if (!open && messages.length > 1) {
      const last = messages[messages.length - 1]
      if (last.role === "assistant") setHasNewMessage(true)
    }
  }, [messages, open])

  const navigate = useCallback(
    (path: string) => {
      router.push(path)
      setOpen(false)
    },
    [router]
  )

  const sendMessage = useCallback(
    async (text?: string) => {
      const userText = (text ?? input).trim()
      if (!userText || loading) return

      setInput("")
      const userMsg: ChatMessage = { role: "user", content: userText }
      const typingMsg: ChatMessage = { role: "assistant", content: "", isTyping: true }

      setMessages((prev) => [...prev, userMsg, typingMsg])
      setLoading(true)

      // Build history for API — exclude typing, trim to MAX_API, enrich with action data
      // Appending action summaries to assistant content ensures the LLM always knows
      // what it fetched/created in previous turns (context memory).
      const history = [...messages, userMsg]
        .filter((m) => !m.isTyping)
        .slice(-MAX_API)
        .map((m) => {
          let content = m.content || ""
          // If this assistant turn had actions, append a compact summary so the
          // next LLM call can refer back to what was done / what data was returned.
          if (m.role === "assistant" && m.actions && m.actions.length > 0) {
            const actionSummary = m.actions
              .map((a) => {
                // Strip markdown bold markers for clean context
                const msg = a.message.replace(/\*\*/g, "")
                // For list-type actions, include the data items
                if (Array.isArray(a.data) && a.data.length > 0) {
                  const items = a.data
                    .slice(0, 10)
                    .map((item: any) =>
                      [item.company, item.title, item.role, item.name, item.message]
                        .filter(Boolean)
                        .join(" — ")
                    )
                    .join("; ")
                  return `${msg} [Items: ${items}]`
                }
                return msg
              })
              .join(" | ")
            if (actionSummary && !content.includes(actionSummary.slice(0, 20))) {
              content = content ? `${content}\n[Actions taken: ${actionSummary}]` : `[Actions taken: ${actionSummary}]`
            }
          }
          return { role: m.role, content }
        })

      try {
        const vid = getVisitorId()
        const now = new Date()
        const res = await fetch("/api/agent/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-visitor-id": vid,
          },
          body: JSON.stringify({
            messages: history,
            visitorId: vid,
            personaMode,
            currentPath: pathname || "/dashboard",
            clientTime: {
              iso: now.toISOString(),
              localString: now.toLocaleString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
              }),
              timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              hour: now.getHours(),
            },
          }),
        })

        const data = await res.json()

        if (data.guestUsage) {
          setGuestUsage(data.guestUsage)
          try {
            localStorage.setItem("hirecompass_guest_ai_count", String(data.guestUsage.count))
          } catch {}
          if (data.guestUsage.count >= data.guestUsage.limit) {
            setIsGuestLimitReached(true)
          }
        }

        if (data.isGuestLimitReached || data.requiresAuth) {
          setIsGuestLimitReached(true)
        }

        if (!res.ok) {
          setMessages((prev) => [
            ...prev.filter((m) => !m.isTyping),
            {
              role: "assistant",
              content:
                data.content ||
                data.error ||
                (personaMode === "direct"
                  ? "Something went wrong on that request. Please try again."
                  : "Something broke on that request. Give me a second and try again."),
              isError: true,
            },
          ])
          return
        }

        const assistantMsg: ChatMessage = {
          role: "assistant",
          content: data.content || "",
          actions: data.actions ?? [],
          navigateTo: data.navigateTo ?? null,
        }

        setMessages((prev) => [...prev.filter((m) => !m.isTyping), assistantMsg])

        // Auto-navigate if triggered
        if (data.navigateTo) {
          setTimeout(() => navigate(data.navigateTo), 800)
        }
      } catch {
        setMessages((prev) => [
          ...prev.filter((m) => !m.isTyping),
          {
            role: "assistant",
            content:
              personaMode === "direct"
                ? "Network error. Check your connection and try again."
                : "Your connection dropped. Check your network and try that again.",
            isError: true,
          },
        ])
      } finally {
        setLoading(false)
      }
    },
    [input, loading, messages, navigate, pathname, personaMode]
  )

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const togglePersonaMode = (nextMode: PersonaMode) => {
    setPersonaMode(nextMode)
    try {
      localStorage.setItem(PERSONA_STORAGE_KEY, nextMode)
    } catch {}
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === "assistant") {
        return [getIntroMessage(nextMode, pathname)]
      }
      return prev
    })
  }

  const clearChat = () => {
    setMessages([getClearedMessage(personaMode)])
    try { localStorage.removeItem(STORAGE_KEY) } catch {}
  }

  const contextualSuggestions = getContextualSuggestions(pathname, personaMode)

  const rememberedCount = messages.filter((m) => !m.isTyping && m.role !== "assistant" || m === messages[0]).length

  if (!mounted || inExamMode || pathname?.startsWith("/assessment")) return null

  return createPortal(
    <>
      {/* ── Mobile Dimming Backdrop Overlay ────────────────────────────────────── */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[9996] bg-slate-950/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
          aria-hidden="true"
        />
      )}

      {/* ── Chat Panel ─────────────────────────────────────────────────────── */}
      <div
        ref={panelRef}
        className={cn(
          "fixed bottom-[5.25rem] sm:bottom-24 left-3 right-3 sm:left-auto sm:right-6 z-[9998]",
          "w-[calc(100vw-1.5rem)] sm:w-[395px] max-w-[430px] sm:max-w-none mx-auto sm:mx-0",
          "flex flex-col",
          "rounded-2xl overflow-hidden",
          "shadow-2xl shadow-slate-950/25 dark:shadow-black/80 ring-1 ring-slate-900/10 dark:ring-white/10",
          "border-2 border-indigo-200/90 dark:border-slate-700",
          "bg-white dark:bg-slate-900",
          "transition-all duration-300 ease-out",
          open
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        )}
        style={{
          maxHeight: "min(620px, calc(100dvh - 128px))",
        }}
      >
        {/* Header (100% Solid) */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 shrink-0">
          <SweetyAvatar className="w-10 h-10 rounded-[14px] shadow-sm shadow-indigo-900/10" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">Sweety</span>
              <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 rounded-full px-2 py-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Online
              </span>
              {isGuest && (
                <span className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 rounded-full px-2 py-0.5">
                  <Sparkles size={10} className="text-amber-500" />
                  {guestUsage ? Math.max(0, guestUsage.limit - guestUsage.count) : 10}/10 left
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {personaMode === "direct" ? "Direct Career Coach" : "Reluctant Career Copilot"}
              {messages.length > 1 && (
                <span className="ml-1.5 text-indigo-500/80 dark:text-indigo-400">
                  · {messages.filter(m => !m.isTyping).length} messages
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <div
              className="inline-flex items-center rounded-lg bg-slate-200/80 dark:bg-slate-900/80 p-0.5 border border-slate-300/60 dark:border-slate-700"
              title="Switch Sweety's tone between Feisty and Direct"
            >
              {(["feisty", "direct"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => togglePersonaMode(mode)}
                  className={cn(
                    "px-2 py-0.5 rounded-md text-[10px] font-semibold capitalize transition-all",
                    personaMode === mode
                      ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
            <button
              onClick={clearChat}
              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-colors"
              title="Clear chat"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Close chat"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Messages (100% Solid Background, No bleed through) */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-3.5 py-4 space-y-4 scroll-smooth bg-slate-100/95 dark:bg-slate-950">
          {messages.map((msg, i) => (
            <MessageBubble key={i} msg={msg} onNavigate={navigate} />
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestions (shown only when 1 message = intro) (100% Solid) */}
        {messages.length === 1 && (
          <div className="px-3.5 pb-4 shrink-0 bg-slate-100/95 dark:bg-slate-950 border-t border-slate-200/60 dark:border-slate-800/80 pt-2.5">
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mb-2 font-bold uppercase tracking-wider pl-1">Suggested for you</p>
            <div className="flex flex-wrap gap-1.5">
              {contextualSuggestions.map((s) => (
                <button
                  key={s.prompt}
                  onClick={() => sendMessage(s.prompt)}
                  disabled={loading}
                  className="text-[11px] px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-slate-700 hover:border-indigo-200 dark:hover:border-indigo-600 shadow-sm transition-all disabled:opacity-40 font-medium"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input or Auth Barrier */}
        {isGuest && isGuestLimitReached ? (
          <div className="p-4 bg-gradient-to-br from-indigo-50/90 via-violet-50/90 to-purple-50/90 dark:from-slate-800 dark:to-slate-850 border-t border-indigo-100 dark:border-slate-700/80 text-center space-y-3">
            <div className="flex items-center justify-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-400">
                <Lock size={16} />
              </span>
              <span className="text-xs font-black text-slate-900 dark:text-slate-100">
                10 Free Guest Messages Used
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {personaMode === "direct"
                ? "Create a free account to continue chatting with Sweety, save your pipeline, and unlock interview coaching."
                : "That is all 10 free messages. Create a free account so I can actually save your pipeline instead of yelling into the void."}
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  openAuthModal({
                    mode: "signup",
                    reason: "10 free guest tokens used. Create an account to unlock unlimited AI chats & personalized coaching.",
                    onSuccess: () => {
                      setIsGuestLimitReached(false)
                    },
                  })
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs shadow-md shadow-indigo-500/20 transition-all"
              >
                <UserPlus size={14} />
                <span>Create Free Account</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  openAuthModal({
                    mode: "login",
                    reason: "Sign in to your HireCompass account to continue your conversation.",
                    onSuccess: () => {
                      setIsGuestLimitReached(false)
                    },
                  })
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors"
              >
                <LogIn size={14} />
                <span>Log In</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="px-3.5 pb-3.5 shrink-0 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pt-3.5">
            <div className="flex items-end gap-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 shadow-inner-sm focus-within:border-indigo-400 dark:focus-within:border-indigo-500 focus-within:bg-white dark:focus-within:bg-slate-800 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all duration-200">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  isGuest
                    ? "Ask Sweety anything (10 free tokens)..."
                    : personaMode === "direct"
                    ? "Ask Sweety to track, prep, or plan..."
                    : "What do you want now..."
                }
                rows={1}
                disabled={loading}
                className="flex-1 resize-none bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none min-h-[20px] max-h-[110px] overflow-y-auto leading-5 pt-0.5 disabled:opacity-50"
                style={{ scrollbarWidth: "none" }}
              />
              <button
                onClick={() => sendMessage()}
                disabled={loading || !input.trim()}
                className={cn(
                  "shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200",
                  input.trim() && !loading
                    ? "bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/30 hover:scale-105 active:scale-95"
                    : "bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed"
                )}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center mt-2 font-medium">
              Enter to send · Shift+Enter for newline
            </p>
          </div>
        )}
      </div>

      {/* ── Floating Trigger Button (Circular Draggable FAB) ── */}
      <button
        ref={fabRef}
        onClick={handleFabClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        id="hire-bot-trigger"
        data-agent-chat="true"
        title={open ? "Close Sweety" : "Open Sweety (Drag anywhere to reposition)"}
        style={
          fabPos
            ? {
                left: `${fabPos.x}px`,
                top: `${fabPos.y}px`,
                bottom: "auto",
                right: "auto",
                touchAction: "none",
              }
            : {
                touchAction: "none",
              }
        }
        className={cn(
          fabPos ? "fixed z-[9999]" : "fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-[9999]",
          "w-12 h-12 sm:w-14 sm:h-14 rounded-full select-none touch-none",
          "flex items-center justify-center cursor-grab active:cursor-grabbing",
          "shadow-xl shadow-indigo-900/30 dark:shadow-black/70",
          "border-2 border-white dark:border-slate-700",
          "hover:scale-105 active:scale-95 transition-transform duration-200 ease-out",
          open
            ? "bg-slate-800 dark:bg-slate-700 text-white"
            : "btn-primary-glow bg-gradient-to-br from-indigo-500 to-violet-600"
        )}
        aria-label={open ? "Close Sweety" : "Open Sweety"}
      >
        {/* Glow pulse when closed */}
        {!open && (
          <span
            className="absolute inset-0 rounded-full bg-indigo-500/40 animate-ping pointer-events-none"
            style={{ animationDuration: "3s" }}
          />
        )}

        {open ? (
          <X className="h-6 w-6 text-white relative z-10" />
        ) : (
          <div className="relative w-full h-full p-1 flex items-center justify-center pointer-events-none">
            <SweetyAvatar
              className="w-full h-full rounded-full bg-transparent border-none shadow-none"
              imageClass="drop-shadow-md rounded-full"
            />
            {/* Online indicator dot */}
            <span className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
            {hasNewMessage && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 rounded-full border-2 border-white dark:border-slate-900 text-[10px] font-bold text-white flex items-center justify-center z-20 shadow-sm animate-bounce">
                !
              </span>
            )}
          </div>
        )}
      </button>

      {/* Sweet Welcome Popup */}
      {!open && welcomePopup && !isDraggingRef.current && (
        <div
          style={{
            animationDelay: "0.2s",
            ...(fabPos
              ? {
                  left: `${Math.max(12, fabPos.x - 260)}px`,
                  top: `${Math.max(70, fabPos.y - 10)}px`,
                  bottom: "auto",
                  right: "auto",
                }
              : {}),
          }}
          className={cn(
            fabPos ? "fixed z-[9997]" : "fixed bottom-20 sm:bottom-8 right-20 sm:right-24 z-[9997]",
            "flex items-center gap-3 px-4 py-3 rounded-2xl rounded-br-sm",
            "bg-white dark:bg-slate-800 border-2 border-indigo-100 dark:border-slate-700 shadow-xl",
            "text-slate-800 dark:text-slate-100 text-sm font-medium max-w-[280px]",
            "animate-in slide-in-from-right-4 fade-in duration-300 backdrop-blur-md"
          )}
        >
          <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center shrink-0">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <span className="leading-snug">{welcomePopup}</span>
        </div>
      )}
    </>,
    document.body
  )
}

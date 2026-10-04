"use client"

import React from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface LogoProps {
  size?: "sm" | "md" | "lg"
  showText?: boolean
  className?: string
  href?: string
}

export function HireCompassIcon({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-800 p-2 shadow-lg shadow-emerald-500/20 ring-1 ring-emerald-400/30",
        className
      )}
    >
      {/* Background ambient glow */}
      <div className="absolute inset-0 rounded-xl bg-emerald-400/20 blur-sm pointer-events-none" />

      {/* Modern High-Precision Compass SVG */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10 text-white transition-transform duration-300 group-hover:rotate-45"
      >
        {/* Outer reticle orbit */}
        <circle
          cx="12"
          cy="12"
          r="9.5"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="2 3"
          className="opacity-70"
        />
        {/* Diamond frame */}
        <path
          d="M12 2.5L21.5 12L12 21.5L2.5 12L12 2.5Z"
          stroke="currentColor"
          strokeWidth="1.2"
          className="opacity-40"
        />
        {/* North pointer (bright mint) */}
        <polygon
          points="12,4 15,12 12,10"
          fill="#34D399"
          className="drop-shadow-[0_0_4px_rgba(52,211,153,0.8)]"
        />
        {/* South pointer (teal dark) */}
        <polygon
          points="12,20 15,12 12,14"
          fill="#064E3B"
        />
        {/* West pointer */}
        <polygon
          points="4,12 12,9 12,12"
          fill="#059669"
        />
        {/* East pointer */}
        <polygon
          points="20,12 12,15 12,12"
          fill="#10B981"
        />
        {/* Center core pulse dot */}
        <circle
          cx="12"
          cy="12"
          r="1.8"
          fill="#FFFFFF"
          className="drop-shadow-[0_0_6px_#FFFFFF]"
        />
      </svg>
    </div>
  )
}

export function Logo({ size = "md", showText = true, className, href = "/dashboard" }: LogoProps) {
  const iconSizes = {
    sm: "h-7 w-7",
    md: "h-9 w-9",
    lg: "h-11 w-11",
  }

  const content = (
    <div className={cn("group flex items-center gap-2.5 select-none", className)}>
      <HireCompassIcon className={iconSizes[size]} />

      {showText && (
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1 leading-none">
            <span className="font-black text-white tracking-tight text-base sm:text-lg">
              Hire<span className="text-emerald-400 bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-300">Compass</span>
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34D399] animate-pulse" />
          </div>
          <span className="text-[10px] font-semibold tracking-wider text-emerald-500/80 uppercase leading-tight mt-0.5">
            Career OS
          </span>
        </div>
      )}
    </div>
  )

  if (href) {
    return (
      <Link href={href} className="inline-flex">
        {content}
      </Link>
    )
  }

  return content
}

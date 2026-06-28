"use client"

import { Flame } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * StreakCounter — günlük seri (üst üste gün). Duolingo ateşi.
 * Büyük gün sayısı + alev ikonu. Yüksek seri = daha büyük alev.
 *
 * <StreakCounter days={7} />  → "🔥 7"
 */
export function StreakCounter({
  days,
  size = "md",
  className,
}: {
  days: number
  size?: "sm" | "md" | "lg"
  className?: string
}) {
  const sizes = {
    sm: { box: "gap-1 px-2 py-1", icon: "h-4 w-4", num: "text-base" },
    md: { box: "gap-1.5 px-3 py-1.5", icon: "h-5 w-5", num: "text-xl" },
    lg: { box: "gap-2 px-4 py-2", icon: "h-7 w-7", num: "text-3xl" },
  }[size]

  const hot = days >= 7

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full bg-gradient-to-r from-orange-500/20 to-red-500/20 font-extrabold",
        sizes.box,
        className
      )}
      title={`${days} günlük seri`}
    >
      <Flame
        className={cn(
          sizes.icon,
          "text-orange-400",
          hot && "animate-pulse drop-shadow-[0_0_6px_rgba(251,146,60,0.8)]"
        )}
      />
      <span className={cn(sizes.num, "text-orange-300")}>{days}</span>
      <span className="text-xs font-medium text-orange-200/70">gün</span>
    </div>
  )
}

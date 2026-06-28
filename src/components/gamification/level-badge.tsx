"use client"

import { calculateLevel } from "@/lib/utils"
import { cn } from "@/lib/utils"

/**
 * LevelBadge — kullanıcının seviyesini gösteren yuvarlak rozet.
 * Avatar'ın yanında, profilde, navigasyonda kullanılır.
 *
 * <LevelBadge xp={450} size="md" />
 */
const sizeMap = {
  sm: "h-8 w-8 text-xs",
  md: "h-12 w-12 text-base",
  lg: "h-16 w-16 text-xl",
  xl: "h-24 w-24 text-3xl",
}

export function LevelBadge({
  xp,
  size = "md",
  showLabel = false,
  className,
}: {
  xp: number
  size?: keyof typeof sizeMap
  showLabel?: boolean
  className?: string
}) {
  const level = calculateLevel(xp)
  return (
    <div className={cn("inline-flex flex-col items-center gap-1", className)}>
      <div
        className={cn(
          "grid place-items-center rounded-full bg-gradient-to-br from-[var(--color-neon-gold)] to-[var(--color-neon-pink)] font-extrabold text-[#1a0524] shadow-lg",
          "ring-2 ring-white/20",
          sizeMap[size]
        )}
      >
        {level}
      </div>
      {showLabel && (
        <span className="text-xs font-semibold text-muted-foreground">
          Seviye {level}
        </span>
      )}
    </div>
  )
}

"use client"

import { Progress } from "@/components/ui/progress"
import { calculateLevel, xpProgress } from "@/lib/utils"
import { cn } from "@/lib/utils"

/**
 * XPBar — seviye + deneyim barı. Üstte seviye rozeti, altta dolan bar,
 * yanında "sonraki seviyeye X XP" bilgisi. xpProgress util'ini kullanır.
 *
 * Kullanım:
 * <XPBar xp={450} />  → seviye 4, %50 dolu
 */
export function XPBar({
  xp,
  variant = "neon",
  showLevel = true,
  className,
}: {
  xp: number
  variant?: "primary" | "neon" | "gold"
  showLevel?: boolean
  className?: string
}) {
  const level = calculateLevel(xp)
  const pct = xpProgress(xp, level)

  return (
    <div className={cn("w-full", className)}>
      <div className="mb-1 flex items-center justify-between text-sm">
        {showLevel && (
          <span className="flex items-center gap-1 font-bold">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-[var(--color-neon-gold)] to-[var(--color-neon-pink)] text-xs text-[#1a0524]">
              {level}
            </span>
            <span className="text-muted-foreground">Seviye {level}</span>
          </span>
        )}
        <span className="text-xs text-muted-foreground">{xp.toLocaleString("tr")} XP</span>
      </div>
      <Progress value={pct} variant={variant} glow size="md" />
    </div>
  )
}

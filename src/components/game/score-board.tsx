"use client"

import { cn } from "@/lib/utils"

/**
 * ScoreBoard — süre, hamle, skor, ilerleme gibi oyun istatistikleri.
 * ornek.html'deki header stats'ın genelleştirilmiş hali.
 *
 * Kullanım:
 * <ScoreBoard stats={[{label:"Süre", value:"00:12", icon:"⏱️"}, ...]} />
 */

export interface ScoreStat {
  label: string
  value: string | number
  icon?: React.ReactNode
  /** Renk vurgusu */
  tone?: "default" | "pink" | "cyan" | "gold" | "success" | "danger"
}

const toneClasses: Record<NonNullable<ScoreStat["tone"]>, string> = {
  default: "",
  pink: "text-[var(--color-neon-pink)]",
  cyan: "text-[var(--color-neon-cyan)]",
  gold: "text-[var(--color-neon-gold)]",
  success: "text-[var(--color-success)]",
  danger: "text-[var(--color-danger)]",
}

export function ScoreBoard({
  stats,
  className,
}: {
  stats: ScoreStat[]
  className?: string
}) {
  return (
    <div className={cn("flex flex-wrap items-center justify-center gap-3", className)}>
      {stats.map((stat, i) => (
        <div
          key={i}
          className="surface-glass flex min-w-[80px] flex-col items-center rounded-2xl px-4 py-2"
        >
          <div className="flex items-center gap-1">
            {stat.icon && <span className="text-sm">{stat.icon}</span>}
            <span className={cn("text-xl font-extrabold", toneClasses[stat.tone ?? "default"])}>
              {stat.value}
            </span>
          </div>
          <span className="text-[11px] text-muted-foreground">{stat.label}</span>
        </div>
      ))}
    </div>
  )
}

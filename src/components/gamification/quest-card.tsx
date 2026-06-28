"use client"

import { Check, Loader2 } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

/**
 * QuestCard — günlük görev kartı. İlerleme + ödül + durum.
 * Çocuğun her gün yapacağı 3 görevden biri. Tamamlayınca jeton/XP.
 *
 * <QuestCard quest={{id, label, icon, reward:{coins:10,xp:20}}}
 *   progress={{current:1,total:2}} />
 */
export interface QuestData {
  id: string
  label: string
  icon: string
  reward: { coins?: number; xp?: number }
}

export function QuestCard({
  quest,
  progress,
  onComplete,
  className,
}: {
  quest: QuestData
  progress: { current: number; total: number }
  onComplete?: () => void
  className?: string
}) {
  const pct = Math.min(100, (progress.current / progress.total) * 100)
  const complete = progress.current >= progress.total
  const claimed = complete // basitleştirilmiş: tamam = toplandı

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border-2 p-3 transition-all",
        claimed
          ? "border-emerald-500/40 bg-emerald-500/5"
          : complete
            ? "border-[var(--color-neon-gold)]/60 bg-amber-500/5 glow-gold"
            : "border-border bg-card",
        className
      )}
    >
      {/* İkon / durum */}
      <div
        className={cn(
          "grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl",
          claimed
            ? "bg-emerald-500/20"
            : "bg-secondary"
        )}
      >
        {claimed ? <Check className="h-5 w-5 text-emerald-500" /> : quest.icon}
      </div>

      {/* İçerik */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className={cn("truncate font-semibold text-sm", claimed && "text-muted-foreground line-through")}>
            {quest.label}
          </p>
          {/* Ödül */}
          <div className="flex shrink-0 items-center gap-1.5">
            {quest.reward.coins && (
              <span className="flex items-center gap-0.5 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-300">
                🪙 {quest.reward.coins}
              </span>
            )}
            {quest.reward.xp && (
              <span className="flex items-center gap-0.5 rounded-full bg-purple-500/15 px-2 py-0.5 text-xs font-bold text-purple-300">
                ⭐ {quest.reward.xp}
              </span>
            )}
          </div>
        </div>

        {/* İlerleme */}
        <div className="mt-1.5 flex items-center gap-2">
          <Progress value={pct} variant={claimed ? "success" : "gold"} size="sm" className="flex-1" />
          <span className="shrink-0 text-[10px] font-medium text-muted-foreground">
            {progress.current}/{progress.total}
          </span>
        </div>
      </div>

      {/* Topla butonu (tamam ama toplanmadıysa) */}
      {complete && !claimed && (
        <button
          onClick={onComplete}
          className="shrink-0 rounded-full bg-gradient-to-r from-[var(--color-neon-gold)] to-amber-400 px-3 py-1.5 text-xs font-bold text-amber-950 active:scale-95"
        >
          Topla
        </button>
      )}
    </div>
  )
}

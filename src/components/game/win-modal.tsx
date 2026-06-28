"use client"

import * as React from "react"
import { Dialog, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Confetti } from "./confetti"
import { ScoreStat, ScoreBoard } from "./score-board"
import { cn } from "@/lib/utils"
import { playWin } from "@/lib/sound"

/**
 * WinModal — oyun kazanma ekranı. ornek.html'deki "Aferin! 🎉" paneli,
 * genelleştirilmiş. Konfeti + istatistik + tekrar oyna / çık.
 *
 * Kullanım:
 * <WinModal open={won} onClose={reset}
 *   title="Aferin! 🎉" subtitle="Çarpım tablosunu çözdün!"
 *   stats={[{label:"Süre", value:"00:24"}, {label:"Hamle", value:12}]}
 *   reward={{ xp: 30, coins: 10 }}
 *   onPlayAgain={newGame} />
 */
export interface WinModalProps {
  open: boolean
  onClose: () => void
  title?: string
  subtitle?: string
  stats?: ScoreStat[]
  /** Kazanılan ödüller */
  reward?: { xp?: number; coins?: number; badges?: string[] }
  onPlayAgain?: () => void
  playAgainLabel?: string
  closeLabel?: string
}

export function WinModal({
  open,
  onClose,
  title = "Aferin! 🎉",
  subtitle = "Harika bir iş çıkardın!",
  stats,
  reward,
  onPlayAgain,
  playAgainLabel = "Tekrar Oyna ✦",
  closeLabel = "Çık",
}: WinModalProps) {
  // Modal açıldığı an zafer sesini çal (konfeti ile eşzamanlı)
  React.useEffect(() => {
    if (open) playWin()
  }, [open])

  return (
    <>
      <Confetti active={open} />
      <Dialog open={open} onClose={onClose} disableBackdropClose className="max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-2 text-6xl animate-bounce-soft">🎉</div>
          <DialogTitle className="text-gradient-gold">{title}</DialogTitle>
          <DialogDescription className="text-base">{subtitle}</DialogDescription>
        </DialogHeader>

        {stats && stats.length > 0 && (
          <div className="my-4">
            <ScoreBoard stats={stats} />
          </div>
        )}

        {reward && (
          <div className="my-4 flex justify-center gap-3">
            {typeof reward.xp === "number" && (
              <RewardPill icon="⭐" label="XP" value={`+${reward.xp}`} tone="gold" />
            )}
            {typeof reward.coins === "number" && (
              <RewardPill icon="🪙" label="Jeton" value={`+${reward.coins}`} tone="cyan" />
            )}
            {reward.badges && reward.badges.length > 0 && (
              <RewardPill icon="🏆" label="Rozet" value={reward.badges[0]} tone="pink" />
            )}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          {onPlayAgain && (
            <Button variant="gold" size="lg" onClick={onPlayAgain} className="w-full sm:w-auto">
              {playAgainLabel}
            </Button>
          )}
          <Button variant="secondary" size="lg" onClick={onClose} className="w-full sm:w-auto">
            {closeLabel}
          </Button>
        </div>
      </Dialog>
    </>
  )
}

function RewardPill({
  icon,
  label,
  value,
  tone,
}: {
  icon: string
  label: string
  value: string
  tone: "gold" | "cyan" | "pink"
}) {
  const toneClass = {
    gold: "text-[var(--color-neon-gold)]",
    cyan: "text-[var(--color-neon-cyan)]",
    pink: "text-[var(--color-neon-pink)]",
  }[tone]
  return (
    <div className="surface-glass flex flex-col items-center rounded-2xl px-4 py-2">
      <span className="text-2xl">{icon}</span>
      <span className={cn("text-lg font-extrabold", toneClass)}>{value}</span>
      <span className="text-[10px] text-muted-foreground">{label}</span>
    </div>
  )
}

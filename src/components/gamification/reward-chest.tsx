"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Confetti } from "@/components/game/confetti"
import { cn } from "@/lib/utils"

/**
 * RewardChest — ödül sandığı. Seviye atlama, günlük giriş, görev toplama.
 * Kapalı sandık → tıkla → açılma animasyonu → içerik + konfeti.
 *
 * Çocuk sandığı açmayı "bekler" → geri dönüş sebebi.
 *
 * <RewardCest reward={{coins:50,xp:100,item:'🎩 Şapka'}} reason="Seviye atladın!" />
 */
export interface ChestReward {
  coins?: number
  xp?: number
  item?: string
}

export function RewardChest({
  reward,
  reason = "Ödülünü al!",
  trigger, // dışarıdan aç
  onOpen,
  className,
}: {
  reward: ChestReward
  reason?: string
  /** Dış tetik (seviye atlayınca true ver) */
  trigger?: boolean
  onOpen?: () => void
  className?: string
}) {
  const [open, setOpen] = React.useState(false)
  const [opened, setOpened] = React.useState(false)

  React.useEffect(() => {
    if (trigger && !opened) handleOpen()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger])

  function handleOpen() {
    setOpen(true)
    setOpened(true)
    onOpen?.()
  }

  return (
    <div className={cn("flex flex-col items-center gap-3 text-center", className)}>
      {!open ? (
        <>
          <button
            onClick={handleOpen}
            className="animate-wiggle text-7xl drop-shadow-[0_0_20px_rgba(255,213,107,0.6)] transition-transform hover:scale-110"
            aria-label="Sandığı aç"
          >
            🎁
          </button>
          <p className="text-sm font-semibold text-muted-foreground">{reason}</p>
          <Button variant="gold" size="sm" onClick={handleOpen}>
            Aç ✦
          </Button>
        </>
      ) : (
        <>
          <div className="relative">
            <span className="block animate-pop text-7xl">📬</span>
            <Confetti active={open} count={40} />
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {reward.coins && <RewardItem emoji="🪙" value={`+${reward.coins}`} tone="gold" />}
            {reward.xp && <RewardItem emoji="⭐" value={`+${reward.xp}`} tone="purple" />}
            {reward.item && <RewardItem emoji="🎁" value={reward.item} tone="cyan" />}
          </div>
        </>
      )}
    </div>
  )
}

function RewardItem({
  emoji,
  value,
  tone,
}: {
  emoji: string
  value: string
  tone: "gold" | "purple" | "cyan"
}) {
  const toneClass = {
    gold: "text-amber-300",
    purple: "text-purple-300",
    cyan: "text-cyan-300",
  }[tone]
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-card/60 px-3 py-1 text-sm font-bold ring-1 ring-white/10">
      <span>{emoji}</span>
      <span className={toneClass}>{value}</span>
    </span>
  )
}

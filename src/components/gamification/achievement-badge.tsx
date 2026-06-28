"use client"

import { cn } from "@/lib/utils"

/**
 * AchievementBadge — rozet gösterimi. Kazanılan = renkli parıltılı,
 * kazanılmayan = silüet (merak uyandırsın). Rozet koleksiyonu, kazanma anı.
 *
 * <AchievementBadge badge={{id,name,icon,description}}
 *   earned progress={{current:3,total:10}} />
 */
export interface BadgeData {
  id: string
  name: string
  icon: string
  description?: string
  /** Nadirlik seviyesi */
  rarity?: "common" | "rare" | "epic" | "legendary"
}

const rarityRing = {
  common: "ring-muted-foreground/30",
  rare: "ring-blue-400/50",
  epic: "ring-purple-400/50",
  legendary: "ring-[var(--color-neon-gold)]/70",
}

const rarityGlow = {
  common: "",
  rare: "glow-cyan",
  epic: "shadow-lg shadow-purple-500/40",
  legendary: "glow-gold",
}

export function AchievementBadge({
  badge,
  earned = false,
  progress,
  size = "md",
  onClick,
  className,
}: {
  badge: BadgeData
  earned?: boolean
  /** İlerleme rozetleri için (3/10 gibi) */
  progress?: { current: number; total: number }
  size?: "sm" | "md" | "lg"
  onClick?: () => void
  className?: string
}) {
  const sizes = {
    sm: { wrap: "w-20", circle: "h-12 w-12 text-2xl", text: "text-[10px]" },
    md: { wrap: "w-28", circle: "h-16 w-16 text-3xl", text: "text-xs" },
    lg: { wrap: "w-36", circle: "h-24 w-24 text-5xl", text: "text-sm" },
  }[size]

  const Comp = onClick ? "button" : "div"
  const pct = progress ? Math.min(100, (progress.current / progress.total) * 100) : 0

  return (
    <Comp
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1.5 text-center",
        onClick && "cursor-pointer transition-transform hover:scale-105",
        className
      )}
      title={earned ? badge.description : "Kazanılmadı — kilitli"}
    >
      <div
        className={cn(
          "relative grid place-items-center rounded-full ring-2",
          sizes.circle,
          earned
            ? cn(
                "bg-gradient-to-br from-[var(--color-neon-gold)] via-[var(--color-neon-pink)] to-[var(--color-neon-purple)]",
                rarityRing[badge.rarity ?? "common"],
                rarityGlow[badge.rarity ?? "common"],
                "animate-bounce-soft"
              )
            : "bg-muted ring-muted-foreground/20 grayscale opacity-50"
        )}
      >
        {earned ? (
          <span className="drop-shadow">{badge.icon}</span>
        ) : (
          <span className="text-muted-foreground">🔒</span>
        )}

        {/* İlerleme şeridi */}
        {progress && !earned && (
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-background px-1.5 text-[9px] font-bold">
            {progress.current}/{progress.total}
          </span>
        )}
      </div>

      <div className="flex flex-col">
        <span className={cn("font-semibold leading-tight", sizes.text)}>
          {earned ? badge.name : "???"}
        </span>
        {earned && badge.rarity === "legendary" && (
          <span className="text-[9px] font-bold uppercase tracking-wide text-[var(--color-neon-gold)]">
            Efsanevi
          </span>
        )}
      </div>
    </Comp>
  )
}

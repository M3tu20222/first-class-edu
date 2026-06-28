"use client"

import { cn } from "@/lib/utils"

/**
 * CoinDisplay — jeton bakiyesi. Dükkan, ödül, kazanma ekranlarında.
 * Tıklanabilir (onClick verilirse) — dükkanı açmak için.
 *
 * <CoinDisplay coins={120} onClick={openShop} />
 */
export function CoinDisplay({
  coins,
  onClick,
  size = "md",
  className,
}: {
  coins: number
  onClick?: () => void
  size?: "sm" | "md" | "lg"
  className?: string
}) {
  const sizes = {
    sm: { box: "gap-1 px-2 py-1 text-sm", emoji: "text-sm" },
    md: { box: "gap-1.5 px-3 py-1.5 text-lg", emoji: "text-lg" },
    lg: { box: "gap-2 px-4 py-2 text-2xl", emoji: "text-2xl" },
  }[size]

  const Comp = onClick ? "button" : "div"

  return (
    <Comp
      onClick={onClick}
      className={cn(
        "inline-flex items-center rounded-full bg-gradient-to-r from-amber-400/20 to-yellow-500/20 font-extrabold text-amber-300 ring-1 ring-amber-400/30",
        sizes.box,
        onClick && "transition-transform hover:scale-105 active:scale-95 cursor-pointer",
        className
      )}
    >
      <span className={sizes.emoji}>🪙</span>
      <span>{coins.toLocaleString("tr")}</span>
    </Comp>
  )
}

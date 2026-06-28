"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Confetti — hafif, CSS-only konfeti efekti. Kazanma anında patlar.
 * canvas/zincir bağımlılığı yok; rastgele konumlanmış div'lerle çalışır.
 *
 * <Confetti active={won} />  — active true olunca 4 sn oynar.
 */
const COLORS = [
  "#ff3d9a", "#2ce0ff", "#ffd56b", "#b14bff",
  "#34d399", "#f87171", "#a78bfa",
]

// Deterministik üretim (Math.random SSR'de sorun çıkarabilir, index kullanıyoruz)
function pieces(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    left: (i * 37) % 100,
    delay: (i % 10) * 0.08,
    duration: 2.2 + (i % 5) * 0.3,
    color: COLORS[i % COLORS.length],
    size: 6 + (i % 4) * 3,
    rotate: (i * 53) % 360,
  }))
}

export function Confetti({
  active,
  count = 60,
  className,
}: {
  active: boolean
  count?: number
  className?: string
}) {
  const [show, setShow] = React.useState(false)

  React.useEffect(() => {
    if (!active) return
    setShow(true)
    const t = setTimeout(() => setShow(false), 4000)
    return () => clearTimeout(t)
  }, [active])

  if (!show) return null

  return (
    <div
      className={cn("pointer-events-none fixed inset-0 z-[200] overflow-hidden", className)}
      aria-hidden
    >
      {pieces(count).map((p, i) => (
        <span
          key={i}
          className="absolute top-[-10px] block animate-[confetti-fall_var(--d)_linear_forwards]"
          style={
            {
              left: `${p.left}%`,
              width: p.size,
              height: p.size * 0.6,
              background: p.color,
              transform: `rotate(${p.rotate}deg)`,
              borderRadius: i % 2 ? "50%" : "2px",
              ["--d" as string]: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            } as React.CSSProperties
          }
        />
      ))}
      <style>{`
        @keyframes confetti-fall {
          to { transform: translateY(105vh) rotate(720deg); opacity: 0.2; }
        }
      `}</style>
    </div>
  )
}

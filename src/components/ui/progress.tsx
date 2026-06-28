import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Progress — XP barı, görev ilerlemesi, seviye barı için.
 * Yüzde 0-100, animasyonlu dolgu, opsiyonel glow.
 */
export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 0-100 arası değer */
  value?: number
  /** Dolgu rengi varyantı */
  variant?: "primary" | "neon" | "gold" | "success"
  /** Yükseklik */
  size?: "sm" | "md" | "lg"
  /** Üzerine parıltı efekti */
  glow?: boolean
}

const variantClasses = {
  primary: "bg-gradient-to-r from-primary to-accent",
  neon: "bg-gradient-to-r from-[var(--color-neon-pink)] to-[var(--color-neon-cyan)]",
  gold: "bg-gradient-to-r from-[var(--color-neon-gold)] to-amber-400",
  success: "bg-gradient-to-r from-[var(--color-success)] to-emerald-400",
}

const sizeClasses = {
  sm: "h-2",
  md: "h-3",
  lg: "h-5",
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value = 0, variant = "primary", size = "md", glow, ...props }, ref) => {
    const clamped = Math.min(100, Math.max(0, value))
    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn(
          "relative w-full overflow-hidden rounded-full bg-secondary",
          sizeClasses[size],
          className
        )}
        {...props}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500 ease-out",
            variantClasses[variant],
            glow && "shadow-lg"
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    )
  }
)
Progress.displayName = "Progress"

export { Progress }

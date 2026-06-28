import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

/**
 * Button — çocuk dostu, geniş yüzeyli, tema-agnostik.
 * Varyantlar hem açık panel hem neon oyun temasında çalışır.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 active:scale-95 select-none touch-target",
  {
    variants: {
      variant: {
        // Ana buton — gradient, parıltılı
        primary:
          "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5",
        // Neon (oyunlar için) — sabit pembe→mor gradient
        neon:
          "bg-gradient-to-r from-[var(--color-neon-pink)] to-[var(--color-neon-purple)] text-white shadow-lg shadow-pink-500/40 hover:shadow-pink-500/60 hover:-translate-y-0.5",
        // Altın (ödül/sandık/kazanma)
        gold:
          "bg-gradient-to-r from-[var(--color-neon-gold)] to-amber-400 text-amber-950 shadow-lg shadow-amber-500/40 hover:shadow-amber-500/60 hover:-translate-y-0.5",
        // İkincil — yumuşak arka plan
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        // Çerçeveli
        outline:
          "border-2 border-primary text-primary bg-transparent hover:bg-primary/10",
        // Hayalet (sadece hover'da arka plan)
        ghost: "hover:bg-secondary text-foreground",
        // Tehlikeli (silme)
        destructive:
          "bg-destructive text-destructive-foreground shadow-lg shadow-destructive/30 hover:shadow-xl",
        // Başarı
        success:
          "bg-[var(--color-success)] text-white shadow-lg shadow-emerald-500/30 hover:-translate-y-0.5",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-6 text-base",
        lg: "h-14 px-8 text-lg",
        xl: "h-16 px-10 text-xl",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }

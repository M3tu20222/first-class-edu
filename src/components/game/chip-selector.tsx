"use client"

import { cn } from "@/lib/utils"

/**
 * ChipSelector — sayı/seçim chip'leri. ornek.html'deki çarpım tablosu
 * seçici (2-10) genelleştirilmiş. Zorluk/seviye/seçim için kullanılır.
 *
 * Kullanım:
 * <ChipSelector options={[2,3,4,5]} value={3} onChange={setN}
 *               labelFn={(n)=>String(n)} />
 */
export interface ChipSelectorProps<T extends string | number> {
  options: T[]
  value: T
  onChange: (v: T) => void
  /** Değeri etikete çevir */
  labelFn?: (v: T) => string
  className?: string
}

export function ChipSelector<T extends string | number>({
  options,
  value,
  onChange,
  labelFn = (v) => String(v),
  className,
}: ChipSelectorProps<T>) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {options.map((opt) => {
        const active = opt === value
        return (
          <button
            key={String(opt)}
            type="button"
            onClick={() => onChange(opt)}
            className={cn(
              "h-11 w-11 rounded-full border-2 text-lg font-bold transition-all active:scale-90 touch-target",
              active
                ? "border-transparent bg-gradient-to-br from-[var(--color-neon-gold)] to-[var(--color-neon-pink)] text-[#1a0524] shadow-lg"
                : "border-[#b14bff] bg-white/10 text-white hover:bg-white/20"
            )}
          >
            {labelFn(opt)}
          </button>
        )
      })}
    </div>
  )
}

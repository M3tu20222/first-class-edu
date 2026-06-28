"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * FlipCard — 3D çevrilen kart. ornek.html'in çekirdek mekaniği,
 * genelleştirilmiş hali. Hafıza/eşleştirme oyunlarının temel taşı.
 *
 * - Arka yüz (back): kapalı kart, parıltılı ✦
 * - Ön yüz (front): içerik (soru, cevap, resim)
 * - `flipped`: açık mı
 * - `matched`: eşleşti (altın vurgu + pop animasyonu)
 *
 * Kullanım:
 * <FlipCard flipped={open} matched={done} onClick={flip}
 *           front={<span>24</span>} variant="answer" />
 */

type Variant = "question" | "answer" | "default"

const frontBg: Record<Variant, string> = {
  // Soru yüzü — pembe/mor
  question:
    "bg-gradient-to-br from-[#ff8fcf] via-[#ff3d9a] to-[#7a1bb0] text-white",
  // Cevap yüzü — cyan/mavi
  answer:
    "bg-gradient-to-br from-[#aef3ff] via-[#2ce0ff] to-[#1f5bd6] text-[#06243a]",
  default: "bg-gradient-to-br from-primary to-accent text-primary-foreground",
}

export interface FlipCardProps {
  /** Açık (çevrilmiş) mi */
  flipped: boolean
  /** Eşleşti mi (altın vurgu) */
  matched?: boolean
  /** Tıklanabilir mi */
  clickable?: boolean
  /** Ön yüz içeriği */
  front: React.ReactNode
  /** Arka yüz içeriği (varsayılan: ✦ yıldız) */
  back?: React.ReactNode
  /** Ön yüz varyantı */
  variant?: Variant
  onClick?: () => void
  className?: string
}

export function FlipCard({
  flipped,
  matched = false,
  clickable = true,
  front,
  back,
  variant = "default",
  onClick,
  className,
}: FlipCardProps) {
  return (
    <div className={cn("relative aspect-square w-full", className)}>
      <button
        type="button"
        onClick={onClick}
        disabled={!clickable || matched}
        aria-label={flipped ? "Açık kart" : "Kapalı kart"}
        className={cn(
          "flip-3d absolute inset-0 rounded-full",
          flipped && "is-flipped",
          matched && "cursor-default",
          clickable && !matched && "cursor-pointer"
        )}
      >
        {/* Arka yüz */}
        <span
          className={cn(
            "flip-face absolute inset-0 grid place-items-center rounded-full border-[3px] border-[#b14bff]",
            "bg-[radial-gradient(circle_at_40%_30%,rgba(255,255,255,0.2),#2a103f_70%)]"
          )}
        >
          {back ?? (
            <span className="animate-twinkle text-4xl text-[#ff5cc8] sm:text-5xl">
              ✦
            </span>
          )}
        </span>

        {/* Ön yüz */}
        <span
          className={cn(
            "flip-face flip-back absolute inset-0 grid place-items-center rounded-full p-2 text-center text-lg font-extrabold sm:text-2xl",
            matched
              ? "animate-pop bg-gradient-to-br from-[#ffd56b] to-[#ff7ac1] text-[#5a1530]"
              : frontBg[variant]
          )}
        >
          {front}
        </span>
      </button>
    </div>
  )
}

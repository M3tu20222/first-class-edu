"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { playCorrect, playWrong } from "@/lib/sound"

/**
 * ChoiceGrid — çoktan seçmeli cevap butonları (quiz mekaniği).
 * Hızlı Toplayıcı, Sayı Bulmaca, Saat Okuma, Canlılar Sınıflandırma kullanır.
 *
 * - Büyük, dokunmatik dostu butonlar (çocuk parmakları için)
 * - Doğru/yanlış anlık renk geri bildirimi
 * - Doğru seçilince otomatik sonraki soru (oyuna onUpdate bırakır)
 *
 * Kullanım:
 * <ChoiceGrid
 *   choices={["24","18","30","12"]}
 *   correct="24"
 *   onAnswer={(ok) => ok && bumpScore()}
 * />
 */
export interface ChoiceGridProps {
  choices: string[]
  correct: string
  onAnswer: (isCorrect: boolean, picked: string) => void
  /** Renk teması */
  tone?: "pink" | "cyan" | "gold" | "green"
  /** Cevap verildikten sonra kilidi aç (yeni seçim yapmayı engelle) */
  disabled?: boolean
  className?: string
}

const toneRing: Record<NonNullable<ChoiceGridProps["tone"]>, string> = {
  pink: "hover:border-[var(--color-neon-pink)] hover:shadow-pink-500/30",
  cyan: "hover:border-[var(--color-neon-cyan)] hover:shadow-cyan-500/30",
  gold: "hover:border-[var(--color-neon-gold)] hover:shadow-amber-500/30",
  green: "hover:border-[var(--color-success)] hover:shadow-emerald-500/30",
}

export function ChoiceGrid({
  choices,
  correct,
  onAnswer,
  tone = "pink",
  disabled,
  className,
}: ChoiceGridProps) {
  const [picked, setPicked] = React.useState<string | null>(null)
  const [locked, setLocked] = React.useState(false)

  // Yeni soruya geçince durumu sıfırla. React'in "prop değişince state sıfırla"
  // deseni: render sırasında, effect'siz (cascading render yok).
  const questionKey = `${correct}|${choices.join("|")}`
  const [prevKey, setPrevKey] = React.useState(questionKey)
  if (questionKey !== prevKey) {
    setPrevKey(questionKey)
    setPicked(null)
    setLocked(false)
  }

  function handle(choice: string) {
    if (locked || disabled) return
    const ok = choice === correct
    setPicked(choice)
    setLocked(true)
    // Çok-duyulu geri bildirim: ses + (yanlışta) titreşim
    if (ok) playCorrect()
    else playWrong()
    onAnswer(ok, choice)
  }

  return (
    <div className={cn("grid grid-cols-2 gap-3 sm:grid-cols-2", className)}>
      {choices.map((c) => {
        const isPicked = picked === c
        const isCorrect = c === correct
        const showState = locked
        return (
          <button
            key={c}
            type="button"
            disabled={locked}
            onClick={() => handle(c)}
            className={cn(
              "surface-glass touch-target min-h-[64px] rounded-2xl border-2 border-white/15 px-4 py-4 text-center text-2xl font-extrabold text-white transition-all",
              "hover:-translate-y-0.5 hover:shadow-lg",
              !locked && toneRing[tone],
              // Doğru cevap her zaman yeşil parlar + "pop" (yanlış seçilse bile
              // doğrunun hangisi olduğu açıkça görünsün)
              showState && isCorrect && "border-[var(--color-success)] glow-cyan animate-pop",
              // Yanlış seçim: dolu kırmızı + sallanma — gözden kaçmaz
              showState &&
                isPicked &&
                !isCorrect &&
                "border-[var(--color-danger)] bg-[var(--color-danger)]/35 animate-shake",
              // Seçilmeyen yanlış şıklar sönükleşir → odak doğruya kayar
              showState && !isCorrect && !isPicked && "opacity-40"
            )}
          >
            <span className="text-3xl sm:text-4xl">{c}</span>
            {showState && isCorrect && <span className="ml-1 text-2xl">✓</span>}
            {showState && isPicked && !isCorrect && <span className="ml-1 text-2xl">✗</span>}
          </button>
        )
      })}
    </div>
  )
}

"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GameShell, WinModal, type ScoreStat } from "@/components/game"
import { calculateReward, submitGameResult, getGame } from "@/games/registry"
import { playCorrect, playWin } from "@/lib/sound"
import { cn } from "@/lib/utils"
import type { GameProps, GameResult } from "@/types/game"

/**
 * Hareket Taklit — Beden Eğitimi dersi (subject: pe).
 *
 * Ekranda bir hareket kartı (zıpla, kollarını aç, tek ayak dur...) gösterilir.
 * Çocuk hareketi yapar, "Yaptım!" butonuna basar (onur sistemi — saymaz ama
 * teşvik eder). MEB BEO.2.1: Denge, esneklik, beden farkındalığı.
 *
 * Pedagojik not: Bu yarı-fiziksel — amacı çocuğu EKRANDAN kaldırmak.
 * "Yaptım!" demek hareketi gerçekten yaptığı anlamına gelir (sistem doğrulamaz,
 * ama çocuk dürüstlüğüne güvenir). Günlük seri/göreve sayılır.
 *
 * Mekanik: hareket kartı → "Yaptım!" → sonraki kart. 12 karttan oluşan seri.
 */

interface MoveDef {
  emoji: string
  name: string
  /** Kaç saniye/kere yapılması öneriliyor (ipucu) */
  reps: string
}

const MOVES: MoveDef[] = [
  { emoji: "🤸", name: "10 kere zıpla", reps: "10 zıplama" },
  { emoji: "🙆", name: "Kollarını yukarı aç, esne", reps: "10 saniye" },
  { emoji: "🦩", name: "Tek ayak üzerinde dur", reps: "10 saniye" },
  { emoji: "🏃", name: "Yerinde koş", reps: "20 saniye" },
  { emoji: "🧘", name: "Derin nefes al, ver", reps: "5 kere" },
  { emoji: "🦗", name: "Sıçra (çömel-kalk)", reps: "8 kere" },
  { emoji: "🕺", name: "Dans et!", reps: "15 saniye" },
  { emoji: "🤳", name: "Sağ elinle sol kulağını tut", reps: "10 saniye" },
  { emoji: "👯", name: "Yerinde step at", reps: "20 kere" },
  { emoji: "🤼", name: "Havada bacak hareketi", reps: "10 kere" },
  { emoji: "🧎", name: "Çömel ve kalk", reps: "8 kere" },
  { emoji: "🌟", name: "Yıldız pozisyonu al", reps: "10 saniye" },
]

const TOTAL = 8

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function HareketTaklit({ onGameEnd }: GameProps) {
  const router = useRouter()
  const config = getGame("hareket-taklit")!

  const [moves] = React.useState<MoveDef[]>(() => shuffle(MOVES).slice(0, TOTAL))
  const [idx, setIdx] = React.useState(0)
  const [done, setDone] = React.useState(0)
  const [start] = React.useState(() => Date.now())
  const [elapsed, setElapsed] = React.useState(0)
  const [won, setWon] = React.useState(false)
  const [flash, setFlash] = React.useState<null | "ok">(null)

  React.useEffect(() => {
    if (won) return
    const t = setInterval(() => setElapsed(Date.now() - start), 300)
    return () => clearInterval(t)
  }, [start, won])

  const move = moves[idx]

  function handleDone() {
    playCorrect()
    setFlash("ok")
    const nextDone = done + 1
    setDone(nextDone)
    setTimeout(() => {
      setFlash(null)
      if (idx + 1 >= TOTAL) finish(nextDone)
      else setIdx(idx + 1)
    }, 800)
  }

  function finish(finalDone: number) {
    setWon(true)
    playWin()
    const durationSec = Math.round((Date.now() - start) / 1000)
    const result: GameResult = {
      gameId: "hareket-taklit",
      score: finalDone * 8,
      correct: finalDone,
      total: TOTAL,
      durationSec,
      perfect: finalDone === TOTAL,
    }
    submitGameResult(result)
    onGameEnd?.(result)
  }

  function fmt(ms: number) {
    const t = Math.floor(ms / 1000)
    return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`
  }

  const durationSec = Math.round(elapsed / 1000)
  const reward = calculateReward(config, {
    gameId: config.id,
    score: done * 8,
    correct: done,
    total: TOTAL,
    durationSec,
    perfect: done === TOTAL,
  })

  const stats: ScoreStat[] = [
    { label: "Süre", value: fmt(elapsed), icon: "⏱️", tone: "cyan" },
    { label: "Hareket", value: `${idx + 1}/${TOTAL}`, icon: "🤸", tone: "gold" },
    { label: "Yaptım", value: done, icon: "✅", tone: "pink" },
  ]

  return (
    <>
      <GameShell
        title="Hareket Taklit"
        subtitle="Hareketi yap, &laquo;Yaptım!&raquo; de!"
        icon="🤸"
        stats={stats}
        onBack={() => router.push("/games")}
      >
        <div className="surface-glass rounded-3xl p-6 text-center">
          <div
            className={cn(
              "mb-4 text-9xl transition-transform",
              flash === "ok" ? "scale-110 animate-pop" : "animate-float"
            )}
          >
            {move.emoji}
          </div>
          <p className="mb-2 text-2xl font-bold text-white">{move.name}</p>
          <p className="mb-6 text-sm text-[#b79cd6]">Önerilen: {move.reps}</p>

          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={handleDone}
              className={cn(
                "touch-target w-full max-w-xs rounded-full border-2 border-[var(--color-neon-gold)] px-8 py-4 text-xl font-extrabold text-white transition-all",
                "bg-[var(--color-neon-gold)]/20 hover:-translate-y-0.5 hover:bg-[var(--color-neon-gold)]/30",
                flash === "ok" && "glow-cyan"
              )}
            >
              ✅ Yaptım!
            </button>
            <button
              type="button"
              onClick={() => {
                if (idx + 1 >= TOTAL) finish(done)
                else setIdx(idx + 1)
              }}
              className="text-sm text-[#b79cd6] underline-offset-2 hover:underline"
            >
              Atla →
            </button>
          </div>
        </div>
      </GameShell>

      <WinModal
        open={won}
        onClose={() => router.push("/games")}
        onPlayAgain={() => router.refresh()}
        title="Hareketlisin! 🤸"
        subtitle={`${TOTAL} hareketten ${done}'sini yaptın!`}
        stats={stats}
        reward={{ xp: reward.xp, coins: reward.coins }}
      />
    </>
  )
}

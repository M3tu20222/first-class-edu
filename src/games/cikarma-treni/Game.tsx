"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GameShell, ChoiceGrid, WinModal, type ScoreStat } from "@/components/game"
import { calculateReward, submitGameResult, getGame } from "@/games/registry"
import type { GameProps, GameResult } from "@/types/game"

/**
 * Çıkarma Treni — zamanlı çıkarma quiz'i.
 * 10 soru, her soruda "a − b = ?" ve 4 seçenek. ChoiceGrid mekaniği
 * (ses + sallanma + renk geri bildirimi otomatik gelir).
 */

const TOTAL = 10

interface Question {
  a: number
  b: number
  answer: number
  choices: string[]
}

/** Doğru cevap + 3 yakın distraktör ile 4 seçenek üret */
function choicesFor(answer: number): string[] {
  const set = new Set<number>([answer])
  while (set.size < 4) {
    const delta = [-3, -2, -1, 1, 2, 3][Math.floor(Math.random() * 6)]
    const cand = answer + delta
    if (cand >= 0) set.add(cand)
  }
  return Array.from(set)
    .sort(() => Math.random() - 0.5)
    .map(String)
}

/** a ≥ b olacak şekilde (negatif sonuç yok — 2. sınıf) */
function makeQuestion(): Question {
  const a = 5 + Math.floor(Math.random() * 16) // 5..20
  const b = Math.floor(Math.random() * (a + 1)) // 0..a
  const answer = a - b
  return { a, b, answer, choices: choicesFor(answer) }
}

export default function CikarmaTreni({ onGameEnd }: GameProps) {
  const router = useRouter()
  const config = getGame("cikarma-treni")!

  const [questions] = React.useState<Question[]>(() =>
    Array.from({ length: TOTAL }, makeQuestion)
  )
  const [idx, setIdx] = React.useState(0)
  const [correct, setCorrect] = React.useState(0)
  const [start] = React.useState(() => Date.now())
  const [elapsed, setElapsed] = React.useState(0)
  const [won, setWon] = React.useState(false)

  React.useEffect(() => {
    if (won) return
    const t = setInterval(() => setElapsed(Date.now() - start), 300)
    return () => clearInterval(t)
  }, [start, won])

  const q = questions[idx]

  function handleAnswer(isCorrect: boolean) {
    const c = correct + (isCorrect ? 1 : 0)
    setCorrect(c)
    setTimeout(() => {
      if (idx + 1 >= TOTAL) finish(c)
      else setIdx(idx + 1)
    }, 650)
  }

  function finish(c: number) {
    setWon(true)
    const durationSec = Math.round((Date.now() - start) / 1000)
    const result: GameResult = {
      gameId: "cikarma-treni",
      score: c * 10,
      correct: c,
      total: TOTAL,
      durationSec,
      perfect: c === TOTAL,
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
    score: correct * 10,
    correct,
    total: TOTAL,
    durationSec,
    perfect: correct === TOTAL,
  })

  const stats: ScoreStat[] = [
    { label: "Süre", value: fmt(elapsed), icon: "⏱️", tone: "cyan" },
    { label: "Soru", value: `${idx + 1}/${TOTAL}`, icon: "🔢", tone: "gold" },
    { label: "Doğru", value: correct, icon: "✅", tone: "pink" },
  ]

  return (
    <>
      <GameShell
        title="Çıkarma Treni"
        subtitle="Çıkar, doğru vagona bin!"
        icon="🚂"
        stats={stats}
        onBack={() => router.push("/games")}
      >
        <div className="surface-glass rounded-3xl p-6 text-center">
          <p className="mb-1 text-sm font-semibold text-[#b79cd6]">Sonuç kaç?</p>
          <p className="mb-6 text-5xl font-extrabold text-white sm:text-6xl">
            {q.a} <span className="text-[var(--color-neon-pink)]">−</span> {q.b}{" "}
            <span className="text-[var(--color-neon-cyan)]">=</span>{" "}
            <span className="text-[var(--color-neon-gold)]">?</span>
          </p>
          <ChoiceGrid
            choices={q.choices}
            correct={String(q.answer)}
            tone="cyan"
            onAnswer={handleAnswer}
          />
        </div>
      </GameShell>

      <WinModal
        open={won}
        onClose={() => router.push("/games")}
        onPlayAgain={() => router.refresh()}
        title="Çuf çuf! 🚂"
        subtitle={`${TOTAL} sorudan ${correct}'sini doğru bildin!`}
        stats={stats}
        reward={{ xp: reward.xp, coins: reward.coins }}
      />
    </>
  )
}

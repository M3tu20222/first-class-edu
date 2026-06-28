"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GameShell, ChoiceGrid, WinModal, type ScoreStat } from "@/components/game"
import { calculateReward, submitGameResult, getGame } from "@/games/registry"
import type { GameProps, GameResult } from "@/types/game"

/**
 * Sayı Bulmaca — eksik sayıyı bul ("3 + ? = 10").
 * 10 soru, 4 seçenek. Toplama/çıkarma karışık. Mantık + işlem becerisi.
 *
 * Gösterim: hidden="right" → "X op ? = Y"; hidden="left" → "? op X = Y"
 */

const TOTAL = 10

type Op = "+" | "−"

interface Question {
  left: number
  op: Op
  right: number
  answer: number
  hidden: "left" | "right"
  choices: string[]
  /** Ekrana yazılacak eşitlik, boşlukla ayrılmış token'lar */
  eq: string
}

function choicesFor(answer: number): string[] {
  const set = new Set<number>([answer])
  while (set.size < 4) {
    const delta = [-4, -3, -2, -1, 1, 2, 3, 4][Math.floor(Math.random() * 8)]
    const cand = answer + delta
    if (cand > 0) set.add(cand)
  }
  return Array.from(set)
    .sort(() => Math.random() - 0.5)
    .map(String)
}

function makeQuestion(): Question {
  const op: Op = Math.random() > 0.5 ? "+" : "−"
  const hidden: "left" | "right" = Math.random() > 0.5 ? "left" : "right"

  let left: number
  let right: number
  let answer: number

  if (op === "+") {
    left = 2 + Math.floor(Math.random() * 12)
    right = 2 + Math.floor(Math.random() * 12)
    answer = left + right // left op right = answer
  } else {
    left = 10 + Math.floor(Math.random() * 15)
    right = 1 + Math.floor(Math.random() * (left - 1))
    answer = left - right
  }

  // "left op right = answer", bir tarafı gizle
  // hidden=right  → "left op ? = answer"   (cevap = right)
  // hidden=left   → "? op right = answer"  (cevap = left)
  const eq =
    hidden === "right"
      ? `${left} ${op} ? = ${answer}`
      : `? ${op} ${right} = ${answer}`

  return {
    left,
    op,
    right,
    answer: hidden === "right" ? right : left,
    hidden,
    choices: choicesFor(hidden === "right" ? right : left),
    eq,
  }
}

export default function SayiBulmaca({ onGameEnd }: GameProps) {
  const router = useRouter()
  const config = getGame("sayi-bulmaca")!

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
      gameId: "sayi-bulmaca",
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
        title="Sayı Bulmaca"
        subtitle="Eksik sayıyı bul!"
        icon="🔍"
        stats={stats}
        onBack={() => router.push("/games")}
      >
        <div className="surface-glass rounded-3xl p-6 text-center">
          <p className="mb-1 text-sm font-semibold text-[#b79cd6]">? yerine ne gelmeli</p>
          <p className="mb-6 text-4xl font-extrabold text-white sm:text-5xl">
            {q.eq.split(" ").map((tok, i) => (
              <span
                key={i}
                className={
                  tok === "?"
                    ? "text-[var(--color-neon-gold)]"
                    : tok === "+" || tok === "−" || tok === "="
                    ? "text-[var(--color-neon-pink)]"
                    : ""
                }
              >
                {tok}{" "}
              </span>
            ))}
          </p>
          <ChoiceGrid
            choices={q.choices}
            correct={String(q.answer)}
            tone="gold"
            onAnswer={handleAnswer}
          />
        </div>
      </GameShell>

      <WinModal
        open={won}
        onClose={() => router.push("/games")}
        onPlayAgain={() => router.refresh()}
        title="Harika! 🧩"
        subtitle={`${TOTAL} bulmacadan ${correct}'sini çözdün!`}
        stats={stats}
        reward={{ xp: reward.xp, coins: reward.coins }}
      />
    </>
  )
}

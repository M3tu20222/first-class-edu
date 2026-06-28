"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GameShell, ChoiceGrid, WinModal, type ScoreStat } from "@/components/game"
import { calculateReward, submitGameResult, getGame } from "@/games/registry"
import type { GameProps, GameResult } from "@/types/game"

/**
 * Ritmik Sayma — dizideki eksik sayıyı bul ("2, 4, ?, 8, 10").
 * 2'şer / 3'er / 5'er / 10'ar ileri sayma (MEB 2. sınıf kazanımı).
 * 10 soru, ChoiceGrid (ses + renk + sallanma otomatik).
 */

const TOTAL = 10
const STEPS = [2, 3, 5, 10]
const LEN = 5 // dizide kaç terim göster

interface Question {
  seq: number[] // tam dizi
  hidden: number // gizlenen indis (0 değil)
  answer: number
  choices: string[]
}

function choicesFor(answer: number, step: number): string[] {
  const set = new Set<number>([answer])
  const deltas = [step, -step, 2 * step, -2 * step, 1, -1]
  let i = 0
  while (set.size < 4 && i < 50) {
    const cand = answer + deltas[i % deltas.length] + (i > deltas.length ? i : 0)
    if (cand > 0 && cand !== answer) set.add(cand)
    i++
  }
  return Array.from(set)
    .sort(() => Math.random() - 0.5)
    .map(String)
}

function makeQuestion(): Question {
  const step = STEPS[Math.floor(Math.random() * STEPS.length)]
  const startMul = 1 + Math.floor(Math.random() * 5)
  const start = step * startMul
  const seq = Array.from({ length: LEN }, (_, i) => start + i * step)
  const hidden = 1 + Math.floor(Math.random() * (LEN - 1)) // ilk terim açık kalsın
  const answer = seq[hidden]
  return { seq, hidden, answer, choices: choicesFor(answer, step) }
}

export default function RitmikSayma({ onGameEnd }: GameProps) {
  const router = useRouter()
  const config = getGame("ritmik-sayma")!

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
      gameId: "ritmik-sayma",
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
        title="Ritmik Sayma"
        subtitle="Örüntüdeki eksik sayıyı bul!"
        icon="🔢"
        stats={stats}
        onBack={() => router.push("/games")}
      >
        <div className="surface-glass rounded-3xl p-6 text-center">
          <p className="mb-4 text-sm font-semibold text-[#b79cd6]">? yerine ne gelmeli</p>
          <div className="mb-6 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {q.seq.map((n, i) => {
              const isHidden = i === q.hidden
              return (
                <React.Fragment key={i}>
                  <span
                    className={
                      isHidden
                        ? "inline-grid min-w-[56px] place-items-center rounded-2xl border-2 border-dashed border-[var(--color-neon-gold)] px-3 py-2 text-3xl font-extrabold text-[var(--color-neon-gold)] sm:text-4xl"
                        : "inline-grid min-w-[56px] place-items-center rounded-2xl bg-white/10 px-3 py-2 text-3xl font-extrabold text-white sm:text-4xl"
                    }
                  >
                    {isHidden ? "?" : n}
                  </span>
                  {i < q.seq.length - 1 && (
                    <span className="text-2xl text-[var(--color-neon-pink)]">,</span>
                  )}
                </React.Fragment>
              )
            })}
          </div>
          <ChoiceGrid
            choices={q.choices}
            correct={String(q.answer)}
            tone="pink"
            onAnswer={handleAnswer}
          />
        </div>
      </GameShell>

      <WinModal
        open={won}
        onClose={() => router.push("/games")}
        onPlayAgain={() => router.refresh()}
        title="Süpersin! 🔢"
        subtitle={`${TOTAL} örüntüden ${correct}'sini çözdün!`}
        stats={stats}
        reward={{ xp: reward.xp, coins: reward.coins }}
      />
    </>
  )
}

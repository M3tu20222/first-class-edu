"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GameShell, ChoiceGrid, WinModal, type ScoreStat } from "@/components/game"
import { calculateReward, submitGameResult, getGame } from "@/games/registry"
import type { GameProps, GameResult } from "@/types/game"

/**
 * Canlılar Sınıflandırma — gösterilen hayvanı doğru gruba ata.
 * "Bu hangi grupta?" + 4 seçenek (Memeli/Kuş/Balık/Böcek/Sürüngen).
 * Fen: canlılar dünyası sınıflandırma kazanımları.
 */

const GROUPS = ["Memeli", "Kuş", "Balık", "Böcek", "Sürüngen"] as const
type Group = (typeof GROUPS)[number]

interface Item {
  emoji: string
  group: Group
}

const POOL: Item[] = [
  { emoji: "🐱", group: "Memeli" },
  { emoji: "🐶", group: "Memeli" },
  { emoji: "🐮", group: "Memeli" },
  { emoji: "🐴", group: "Memeli" },
  { emoji: "🐦", group: "Kuş" },
  { emoji: "🦅", group: "Kuş" },
  { emoji: "🦉", group: "Kuş" },
  { emoji: "🐟", group: "Balık" },
  { emoji: "🦈", group: "Balık" },
  { emoji: "🐠", group: "Balık" },
  { emoji: "🐝", group: "Böcek" },
  { emoji: "🦋", group: "Böcek" },
  { emoji: "🐍", group: "Sürüngen" },
  { emoji: "🐢", group: "Sürüngen" },
  { emoji: "🦎", group: "Sürüngen" },
]

const TOTAL = 10

interface Round {
  item: Item
  choices: string[]
}

function makeRounds(): Round[] {
  const items = [...POOL].sort(() => Math.random() - 0.5).slice(0, TOTAL)
  return items.map((item) => {
    const distractors = GROUPS.filter((g) => g !== item.group).sort(
      () => Math.random() - 0.5
    )
    const choices = [item.group, ...distractors.slice(0, 3)].sort(
      () => Math.random() - 0.5
    )
    return { item, choices }
  })
}

export default function CanlilarSiniflandirma({ onGameEnd }: GameProps) {
  const router = useRouter()
  const config = getGame("canlilar-siniflandirma")!

  const [rounds] = React.useState<Round[]>(makeRounds)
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

  const round = rounds[idx]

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
      gameId: "canlilar-siniflandirma",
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
    { label: "Canlı", value: `${idx + 1}/${TOTAL}`, icon: "🐾", tone: "gold" },
    { label: "Doğru", value: correct, icon: "✅", tone: "pink" },
  ]

  return (
    <>
      <GameShell
        title="Canlılar Dünyası"
        subtitle="Hayvanı doğru gruba koy!"
        icon="🐾"
        stats={stats}
        onBack={() => router.push("/games")}
      >
        <div className="surface-glass rounded-3xl p-6 text-center">
          <div className="mb-2 text-8xl animate-float">{round.item.emoji}</div>
          <p className="mb-6 text-lg font-semibold text-[#b79cd6]">Bu hangi grupta?</p>
          <ChoiceGrid
            choices={round.choices}
            correct={round.item.group}
            tone="green"
            onAnswer={handleAnswer}
          />
        </div>
      </GameShell>

      <WinModal
        open={won}
        onClose={() => router.push("/games")}
        onPlayAgain={() => router.refresh()}
        title="Bilgin var! 🌍"
        subtitle={`${TOTAL} canlıdan ${correct}'sini doğru grupladın!`}
        stats={stats}
        reward={{ xp: reward.xp, coins: reward.coins }}
      />
    </>
  )
}

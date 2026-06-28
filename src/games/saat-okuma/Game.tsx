"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GameShell, ChoiceGrid, WinModal, type ScoreStat } from "@/components/game"
import { calculateReward, submitGameResult, getGame } from "@/games/registry"
import type { GameProps, GameResult } from "@/types/game"

/**
 * Saat Okuma — analog saat → dijital saat.
 * SVG akrep/yelkovan çizilir, çocuk doğru dijital zamanı seçer.
 * 2. sınıf: tam saatler + çeyrekler (00/15/30/45 dk).
 */

const MINUTES = [0, 15, 30, 45]
const TOTAL = 8

interface ClockTime {
  hour: number // 1-12
  minute: number // 0|15|30|45
}

interface Round {
  time: ClockTime
  choices: string[]
  correct: string
}

function fmtTime(t: ClockTime): string {
  return `${t.hour}:${String(t.minute).padStart(2, "0")}`
}

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function makeRound(): Round {
  const time: ClockTime = {
    hour: 1 + Math.floor(Math.random() * 12),
    minute: rand(MINUTES),
  }
  const correct = fmtTime(time)
  const set = new Set<string>([correct])
  while (set.size < 4) {
    const dh = time.hour + [-2, -1, 1, 2][Math.floor(Math.random() * 4)]
    const dm = rand(MINUTES)
    const h = ((dh - 1 + 12) % 12) + 1 // 1-12 arası sar
    set.add(`${h}:${String(dm).padStart(2, "0")}`)
  }
  return { time, correct, choices: Array.from(set).sort(() => Math.random() - 0.5) }
}

/** Analog saat SVG'i */
function AnalogClock({ time }: { time: ClockTime }) {
  const hourAngle = ((time.hour % 12) + time.minute / 60) * 30 // 360/12
  const minuteAngle = time.minute * 6 // 360/60

  return (
    <svg viewBox="0 0 200 200" className="mx-auto h-48 w-48 sm:h-56 sm:w-56">
      {/* Kadran */}
      <circle cx="100" cy="100" r="92" fill="hsla(270,45%,13%,0.9)" stroke="var(--color-neon-cyan)" strokeWidth="4" />
      <circle cx="100" cy="100" r="92" fill="none" stroke="var(--color-neon-pink)" strokeWidth="1" opacity="0.4" />
      {/* 12 saat tiki */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180
        const x1 = 100 + Math.sin(a) * 80
        const y1 = 100 - Math.cos(a) * 80
        const x2 = 100 + Math.sin(a) * 88
        const y2 = 100 - Math.cos(a) * 88
        return (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--color-neon-gold)" strokeWidth="3" strokeLinecap="round" />
        )
      })}
      {/* Akrep (kısa, pembe) */}
      <line
        x1="100" y1="100"
        x2={100 + Math.sin((hourAngle * Math.PI) / 180) * 45}
        y2={100 - Math.cos((hourAngle * Math.PI) / 180) * 45}
        stroke="var(--color-neon-pink)" strokeWidth="6" strokeLinecap="round"
      />
      {/* Yelkovan (uzun, cyan) */}
      <line
        x1="100" y1="100"
        x2={100 + Math.sin((minuteAngle * Math.PI) / 180) * 68}
        y2={100 - Math.cos((minuteAngle * Math.PI) / 180) * 68}
        stroke="var(--color-neon-cyan)" strokeWidth="4" strokeLinecap="round"
      />
      <circle cx="100" cy="100" r="7" fill="var(--color-neon-gold)" />
    </svg>
  )
}

export default function SaatOkuma({ onGameEnd }: GameProps) {
  const router = useRouter()
  const config = getGame("saat-okuma")!

  const [rounds] = React.useState<Round[]>(() => Array.from({ length: TOTAL }, makeRound))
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
      gameId: "saat-okuma",
      score: c * 12,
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
    score: correct * 12,
    correct,
    total: TOTAL,
    durationSec,
    perfect: correct === TOTAL,
  })

  const stats: ScoreStat[] = [
    { label: "Süre", value: fmt(elapsed), icon: "⏱️", tone: "cyan" },
    { label: "Saat", value: `${idx + 1}/${TOTAL}`, icon: "🕐", tone: "gold" },
    { label: "Doğru", value: correct, icon: "✅", tone: "pink" },
  ]

  return (
    <>
      <GameShell
        title="Saat Okuma"
        subtitle="Saati oku, doğru zamanı bul!"
        icon="🕐"
        stats={stats}
        onBack={() => router.push("/games")}
      >
        <div className="surface-glass rounded-3xl p-6 text-center">
          <AnalogClock time={round.time} />
          <p className="mb-5 mt-3 text-lg font-semibold text-[#b79cd6]">Saat kaç?</p>
          <ChoiceGrid
            choices={round.choices}
            correct={round.correct}
            tone="cyan"
            onAnswer={handleAnswer}
          />
        </div>
      </GameShell>

      <WinModal
        open={won}
        onClose={() => router.push("/games")}
        onPlayAgain={() => router.refresh()}
        title="Zamanın tamamdır! ⏰"
        subtitle={`${TOTAL} saatten ${correct}'sini okudun!`}
        stats={stats}
        reward={{ xp: reward.xp, coins: reward.coins }}
      />
    </>
  )
}

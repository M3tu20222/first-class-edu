"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GameShell, ChoiceGrid, WinModal, type ScoreStat } from "@/components/game"
import { calculateReward, submitGameResult, getGame } from "@/games/registry"
import type { GameProps, GameResult } from "@/types/game"

/**
 * Mevsim Eşleştirme — Hayat Bilgisi dersi (subject: science).
 *
 * Bir doğa olayı/görseli (kar, yaprak, çiçek, güneş...) gösterilir; 4 mevsimden
 * hangisine ait olduğunu bul. MEB HB.2.5.1: Hava olayları ve mevsimler ilişkisi.
 * Yıllık plan "Doğa ve Çevre" temasıyla eşleşir.
 *
 * Mekanik: ChoiceGrid ile 4 seçenekli (4 mevsim).
 */

const SEASONS = ["İlkbahar", "Yaz", "Sonbahar", "Kış"] as const
type Season = (typeof SEASONS)[number]

interface EventDef {
  emoji: string
  name: string
  season: Season
}

/** Doğa olayları — her mevsim için çeşitli görseller */
const EVENTS: EventDef[] = [
  // İlkbahar
  { emoji: "🌸", name: "Çiçek Açması", season: "İlkbahar" },
  { emoji: "🐝", name: "Arılar", season: "İlkbahar" },
  { emoji: "🌱", name: "Filizlenme", season: "İlkbahar" },
  { emoji: "☔", name: "Bahar Yağmuru", season: "İlkbahar" },
  // Yaz
  { emoji: "☀️", name: "Güneş", season: "Yaz" },
  { emoji: "🍉", name: "Karpuz", season: "Yaz" },
  { emoji: "🏖️", name: "Plaj", season: "Yaz" },
  { emoji: "🍦", name: "Dondurma", season: "Yaz" },
  // Sonbahar
  { emoji: "🍂", name: "Sararan Yapraklar", season: "Sonbahar" },
  { emoji: "🍁", name: "Düşen Yaprak", season: "Sonbahar" },
  { emoji: "🌰", name: "Kestane", season: "Sonbahar" },
  { emoji: "🍄", name: "Mantar", season: "Sonbahar" },
  // Kış
  { emoji: "❄️", name: "Kar", season: "Kış" },
  { emoji: "⛄", name: "Kardan Adam", season: "Kış" },
  { emoji: "🧣", name: "Atkı", season: "Kış" },
  { emoji: "⛷️", name: "Kayak", season: "Kış" },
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

interface Round {
  event: EventDef
  choices: string[]
}

function makeRounds(): Round[] {
  const picked = shuffle(EVENTS).slice(0, TOTAL)
  return picked.map((event) => {
    // 4 mevsimi karıştır — her zaman hepsi görünür
    const choices = shuffle([...SEASONS])
    return { event, choices }
  })
}

export default function MevsimEslestirme({ onGameEnd }: GameProps) {
  const router = useRouter()
  const config = getGame("mevsim-eslestirme")!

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
    }, 800)
  }

  function finish(c: number) {
    setWon(true)
    const durationSec = Math.round((Date.now() - start) / 1000)
    const result: GameResult = {
      gameId: "mevsim-eslestirme",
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
    { label: "Olay", value: `${idx + 1}/${TOTAL}`, icon: "🌦️", tone: "gold" },
    { label: "Doğru", value: correct, icon: "✅", tone: "pink" },
  ]

  return (
    <>
      <GameShell
        title="Mevsim Eşleştirme"
        subtitle="Olayı doğru mevsime koy!"
        icon="🌦️"
        stats={stats}
        onBack={() => router.push("/games")}
      >
        <div className="surface-glass rounded-3xl p-6 text-center">
          <div className="mb-2 text-8xl animate-float">{round.event.emoji}</div>
          <p className="mb-1 text-xl font-bold text-white">{round.event.name}</p>
          <p className="mb-6 text-sm font-semibold text-[#b79cd6]">
            Bu olay hangi mevsimde olur?
          </p>
          <ChoiceGrid
            choices={round.choices}
            correct={round.event.season}
            tone="green"
            onAnswer={handleAnswer}
          />
        </div>
      </GameShell>

      <WinModal
        open={won}
        onClose={() => router.push("/games")}
        onPlayAgain={() => router.refresh()}
        title="Mevsimleri bildin! 🍂"
        subtitle={`${TOTAL} olayın ${correct}'sini doğru mevsime koydun!`}
        stats={stats}
        reward={{ xp: reward.xp, coins: reward.coins }}
      />
    </>
  )
}

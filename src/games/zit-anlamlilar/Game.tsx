"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GameShell, ChoiceGrid, WinModal, type ScoreStat } from "@/components/game"
import { calculateReward, submitGameResult, getGame } from "@/games/registry"
import type { GameProps, GameResult } from "@/types/game"

/**
 * Zıt Anlamlılar — verilen kelimenin zıttını (karşıt anlamlısını) seç.
 * 10 soru, 4 seçenek. ChoiceGrid (ses + renk + sallanma otomatik).
 * Türkçe kelime hazinesi (MEB 2. sınıf — zıt anlamlı kelimeler).
 */

const TOTAL = 10

/** Zıt anlamlı çiftler (her ikisi de soru olarak sorulabilir) */
const PAIRS: [string, string][] = [
  ["büyük", "küçük"],
  ["uzun", "kısa"],
  ["açık", "kapalı"],
  ["sıcak", "soğuk"],
  ["hızlı", "yavaş"],
  ["mutlu", "üzgün"],
  ["dolu", "boş"],
  ["temiz", "kirli"],
  ["yukarı", "aşağı"],
  ["gündüz", "gece"],
  ["ileri", "geri"],
  ["yeni", "eski"],
  ["aç", "tok"],
  ["güzel", "çirkin"],
  ["kalın", "ince"],
  ["ağır", "hafif"],
  ["zengin", "fakir"],
  ["doğru", "yanlış"],
]

interface Question {
  word: string
  answer: string // zıttı
  choices: string[]
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Tüm benzersiz kelimeler (distraktör havuzu) */
const ALL_WORDS = Array.from(new Set(PAIRS.flat()))

function buildQuestions(): Question[] {
  // Çiftleri karıştır, her birinden bir soru üret (rastgele tarafı sor)
  return shuffle(PAIRS)
    .slice(0, TOTAL)
    .map(([a, b]) => {
      const askA = Math.random() > 0.5
      const word = askA ? a : b
      const answer = askA ? b : a
      // Distraktörler: cevap ve sorulan kelime DIŞINDAki kelimelerden 3 tane
      const distractors = shuffle(
        ALL_WORDS.filter((w) => w !== word && w !== answer)
      ).slice(0, 3)
      const choices = shuffle([answer, ...distractors])
      return { word, answer, choices }
    })
}

export default function ZitAnlamlilar({ onGameEnd }: GameProps) {
  const router = useRouter()
  const config = getGame("zit-anlamlilar")!

  const [questions] = React.useState<Question[]>(buildQuestions)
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
      gameId: "zit-anlamlilar",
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
    { label: "Kelime", value: `${idx + 1}/${TOTAL}`, icon: "🔤", tone: "gold" },
    { label: "Doğru", value: correct, icon: "✅", tone: "pink" },
  ]

  return (
    <>
      <GameShell
        title="Zıt Anlamlılar"
        subtitle="Kelimenin zıttını bul!"
        icon="🔁"
        stats={stats}
        onBack={() => router.push("/games")}
      >
        <div className="surface-glass rounded-3xl p-6 text-center">
          <p className="mb-1 text-sm font-semibold text-[#b79cd6]">Bunun zıttı hangisi?</p>
          <p className="mb-6 text-5xl font-extrabold text-[var(--color-neon-gold)] sm:text-6xl">
            {q.word}
          </p>
          <ChoiceGrid
            choices={q.choices}
            correct={q.answer}
            tone="gold"
            onAnswer={handleAnswer}
          />
        </div>
      </GameShell>

      <WinModal
        open={won}
        onClose={() => router.push("/games")}
        onPlayAgain={() => router.refresh()}
        title="Bravo! 🔁"
        subtitle={`${TOTAL} kelimeden ${correct}'sini doğru bildin!`}
        stats={stats}
        reward={{ xp: reward.xp, coins: reward.coins }}
      />
    </>
  )
}

"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GameShell, FlipCard, WinModal, type ScoreStat } from "@/components/game"
import { calculateReward, submitGameResult, getGame } from "@/games/registry"
import type { GameProps, GameResult } from "@/types/game"

/**
 * Kelime Hafızası — kelime ↔ emoji eşleştirme (hafıza oyunu).
 * "KEDİ" kartı ile 🐱 kartını bul. Çarpım Yıldızları'nın hafıza mekaniğini
 * Türkçe kelime hazinesi için kullanır.
 */

interface CardData {
  pair: number
  kind: "word" | "emoji"
  label: string
  matched: boolean
  flipped: boolean
}

// 8 kelime ↔ emoji çifti (2. sınıf seviyesi)
const PAIRS: { word: string; emoji: string }[] = [
  { word: "KEDİ", emoji: "🐱" },
  { word: "KÖPEK", emoji: "🐶" },
  { word: "EV", emoji: "🏠" },
  { word: "GÜNEŞ", emoji: "☀️" },
  { word: "AĞAÇ", emoji: "🌳" },
  { word: "ARABA", emoji: "🚗" },
  { word: "ELMA", emoji: "🍎" },
  { word: "BALIK", emoji: "🐟" },
]

const PAIR_COUNT = PAIRS.length

function buildDeck(): CardData[] {
  const deck: CardData[] = []
  PAIRS.forEach((p, i) => {
    deck.push({ pair: i, kind: "word", label: p.word, matched: false, flipped: false })
    deck.push({ pair: i, kind: "emoji", label: p.emoji, matched: false, flipped: false })
  })
  // Karıştır (Fisher-Yates)
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

export default function KelimeHafizasi({ onGameEnd }: GameProps) {
  const router = useRouter()
  const config = getGame("kelime-hafizasi")!

  const [cards, setCards] = React.useState<CardData[]>(buildDeck)
  const [active, setActive] = React.useState<CardData[]>([])
  const [moves, setMoves] = React.useState(0)
  const [found, setFound] = React.useState(0)
  const [start, setStart] = React.useState<number | null>(null)
  const [elapsed, setElapsed] = React.useState(0)
  const [won, setWon] = React.useState(false)

  React.useEffect(() => {
    if (start === null || won) return
    const t = setInterval(() => setElapsed(Date.now() - start), 300)
    return () => clearInterval(t)
  }, [start, won])

  function flip(idx: number) {
    const card = cards[idx]
    if (!card || card.matched || card.flipped) return
    if (active.length >= 2) return
    if (start === null) setStart(Date.now())

    const next = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c))
    const newActive = [...active, next[idx]]
    setCards(next)
    setActive(newActive as CardData[])

    if (newActive.length === 2) {
      setMoves((m) => m + 1)
      const [a, b] = newActive

      if (a.pair === b.pair && a.kind !== b.kind) {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) => (c.pair === a.pair ? { ...c, matched: true } : c))
          )
          setActive([])
          setFound((f) => {
            const nf = f + 1
            if (nf === PAIR_COUNT) handleWin()
            return nf
          })
        }, 400)
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.pair === a.pair || c.pair === b.pair ? { ...c, flipped: false } : c
            )
          )
          setActive([])
        }, 900)
      }
    }
  }

  function handleWin() {
    setWon(true)
    const durationSec = Math.round(elapsed / 1000)
    const result: GameResult = {
      gameId: "kelime-hafizasi",
      score: Math.max(0, 100 - moves * 3),
      correct: PAIR_COUNT,
      total: PAIR_COUNT,
      durationSec,
      perfect: moves <= PAIR_COUNT,
    }
    submitGameResult(result)
    onGameEnd?.(result)
  }

  function newGame() {
    setCards(buildDeck())
    setActive([])
    setMoves(0)
    setFound(0)
    setStart(null)
    setElapsed(0)
    setWon(false)
  }

  function fmt(ms: number) {
    const t = Math.floor(ms / 1000)
    return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`
  }

  const durationSec = Math.round(elapsed / 1000)
  const reward = calculateReward(config, {
    gameId: config.id,
    score: Math.max(0, 100 - moves * 3),
    correct: PAIR_COUNT,
    total: PAIR_COUNT,
    durationSec,
    perfect: moves <= PAIR_COUNT,
  })

  const stats: ScoreStat[] = [
    { label: "Süre", value: fmt(elapsed), icon: "⏱️", tone: "cyan" },
    { label: "Hamle", value: moves, icon: "👆", tone: "gold" },
    { label: "Eşleşen", value: `${found}/${PAIR_COUNT}`, icon: "✨", tone: "pink" },
  ]

  return (
    <>
      <GameShell
        title="Kelime Hafızası"
        subtitle="Kelimeyi resmiyle eşleştir!"
        icon="🃏"
        stats={stats}
        onBack={() => router.push("/games")}
      >
        <div className="game-grid grid-cols-4">
          {cards.map((card, idx) => (
            <FlipCard
              key={idx}
              flipped={card.flipped}
              matched={card.matched}
              variant={card.kind === "word" ? "question" : "answer"}
              front={card.label}
              onClick={() => flip(idx)}
            />
          ))}
        </div>
      </GameShell>

      <WinModal
        open={won}
        onClose={newGame}
        onPlayAgain={newGame}
        title="Aferin! 🎉"
        subtitle="Tüm kelimeleri eşleştirdin!"
        stats={stats}
        reward={{ xp: reward.xp, coins: reward.coins }}
      />
    </>
  )
}

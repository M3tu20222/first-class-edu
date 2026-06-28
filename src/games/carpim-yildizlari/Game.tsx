"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GameShell, FlipCard, ChipSelector, WinModal, type ScoreStat } from "@/components/game"
import { calculateReward, submitGameResult } from "@/games/registry"
import { getGame } from "@/games/registry"
import type { GameProps, GameResult } from "@/types/game"

/**
 * Çarpım Yıldızları — ornek.html'in React + tasarım sistemine çevrilmiş hali.
 * Tüm yeniden kullanılabilir componentleri (GameShell, FlipCard, ChipSelector,
 * WinModal) kullanır. ornek.html'deki saf JS mantığı burada React state'inde.
 *
 * Bu oyun, "yeni oyun nasıl yazılır" referans örneğidir.
 */

interface CardData {
  pair: number
  kind: "q" | "a"
  label: string
  matched: boolean
  flipped: boolean
}

const TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10]

export default function CarpimYildizlari({ onGameEnd, level = 2 }: GameProps) {
  const router = useRouter()
  const config = getGame("carpim-yildizlari")!

  const [table, setTable] = React.useState<number>(Number(level) || 2)
  const [cards, setCards] = React.useState<CardData[]>([])
  const [active, setActive] = React.useState<CardData[]>([])
  const [moves, setMoves] = React.useState(0)
  const [foundPairs, setFoundPairs] = React.useState(0)
  const [startTime, setStartTime] = React.useState<number | null>(null)
  const [elapsed, setElapsed] = React.useState(0)
  const [won, setWon] = React.useState(false)

  // Sayaç
  React.useEffect(() => {
    if (startTime === null || won) return
    const t = setInterval(() => setElapsed(Date.now() - startTime), 300)
    return () => clearInterval(t)
  }, [startTime, won])

  // Yeni oyun başlat
  const newGame = React.useCallback(
    (t: number) => {
      setStartTime(null)
      setElapsed(0)
      setMoves(0)
      setFoundPairs(0)
      setActive([])
      setWon(false)

      const deck: CardData[] = []
      for (let n = 1; n <= 10; n++) {
        deck.push({ pair: n, kind: "q", label: `${t} × ${n}`, matched: false, flipped: false })
        deck.push({ pair: n, kind: "a", label: String(t * n), matched: false, flipped: false })
      }
      // Karıştır (Fisher-Yates)
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[deck[i], deck[j]] = [deck[j], deck[i]]
      }
      setCards(deck)
    },
    []
  )

  React.useEffect(() => {
    newGame(table)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table])

  // Kart çevirme mantığı
  function flip(idx: number) {
    const card = cards[idx]
    if (!card || card.matched || card.flipped) return
    if (active.length >= 2) return

    if (startTime === null) setStartTime(Date.now())

    const next = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c))
    const newActive = [...active, next[idx]]
    setCards(next)
    setActive(newActive as CardData[])

    if (newActive.length === 2) {
      setMoves((m) => m + 1)
      const [a, b] = newActive

      if (a.pair === b.pair && a.kind !== b.kind) {
        // Eşleşti
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.pair === a.pair ? { ...c, matched: true } : c
            )
          )
          setActive([])
          setFoundPairs((f) => {
            const nf = f + 1
            if (nf === 10) handleWin()
            return nf
          })
        }, 400)
      } else {
        // Eşleşmedi — geri çevir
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
      gameId: "carpim-yildizlari",
      score: Math.max(0, 100 - moves * 2),
      correct: 10,
      total: 10,
      durationSec,
      perfect: moves <= 10,
    }
    // Backend'e gönder (hazır değilse sessiz geç)
    submitGameResult(result)
    onGameEnd?.(result)
  }

  function fmt(ms: number) {
    const t = Math.floor(ms / 1000)
    return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`
  }

  const reward = calculateReward(config, {
    gameId: config.id,
    score: Math.max(0, 100 - moves * 2),
    correct: 10,
    total: 10,
    durationSec: Math.round(elapsed / 1000),
    perfect: moves <= 10,
  })

  const stats: ScoreStat[] = [
    { label: "Süre", value: fmt(elapsed), icon: "⏱️", tone: "cyan" },
    { label: "Hamle", value: moves, icon: "👆", tone: "gold" },
    { label: "Eşleşen", value: `${foundPairs}/10`, icon: "✨", tone: "pink" },
  ]

  return (
    <>
      <GameShell
        title="Çarpım Yıldızları"
        subtitle="Eşleştir, çöz, parılda!"
        icon="✖️"
        stats={stats}
        onBack={() => router.push("/games")}
      >
        {/* Çarpım tablosu seçici */}
        <div className="mb-4 flex justify-center">
          <ChipSelector
            options={TABLES}
            value={table}
            onChange={(t) => setTable(t)}
            labelFn={(n) => `${n}`}
          />
        </div>

        {/* Oyun tahtası */}
        <div className="game-grid grid-cols-4 sm:grid-cols-5">
          {cards.map((card, idx) => (
            <FlipCard
              key={idx}
              flipped={card.flipped}
              matched={card.matched}
              variant={card.kind === "q" ? "question" : "answer"}
              front={card.label}
              onClick={() => flip(idx)}
            />
          ))}
        </div>
      </GameShell>

      <WinModal
        open={won}
        onClose={() => newGame(table)}
        onPlayAgain={() => newGame(table)}
        title="Aferin! 🎉"
        subtitle={`${table} çarpım tablosunu çözdün!`}
        stats={stats}
        reward={{ xp: reward.xp, coins: reward.coins }}
        playAgainLabel="Tekrar Oyna ✦"
      />
    </>
  )
}

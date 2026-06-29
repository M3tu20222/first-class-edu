"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GameShell, WinModal, type ScoreStat } from "@/components/game"
import { calculateReward, submitGameResult, getGame } from "@/games/registry"
import { playCorrect, playWrong } from "@/lib/sound"
import { cn } from "@/lib/utils"
import type { GameProps, GameResult } from "@/types/game"

/**
 * Sağlıklı Tabağım — Hayat Bilgisi dersi (subject: science).
 *
 * Bir yiyecek kartı gösterilir; 3 kategoriden doğru olana tıklanır:
 * "Çok Ye" (sebze/meyve/su), "Az Ye" (tatlı/fast food), "Bazen" (ekmek/süt).
 * MEB HB.2.2.1: Sağlıklı büyüme ve beslenme alışkanlıkları.
 * Yıllık plan "Sağlığım ve Güvenliğim" temasıyla eşleşir.
 *
 * Mekanik: 3 seçenekli çoktan seçmeli (ChoiceGrid 4'lük; burada özel 3'lük).
 */

type Category = "cok_ye" | "az_ye" | "bazen"

interface FoodDef {
  emoji: string
  name: string
  category: Category
}

const CATEGORIES: Record<Category, { label: string; emoji: string; tone: string }> = {
  cok_ye: { label: "Çok Ye", emoji: "🥗", tone: "success" },
  az_ye: { label: "Az Ye", emoji: "🍬", tone: "warning" },
  bazen: { label: "Bazen", emoji: "🍞", tone: "neutral" },
}

const FOODS: FoodDef[] = [
  { emoji: "🍎", name: "Elma", category: "cok_ye" },
  { emoji: "🥕", name: "Havuç", category: "cok_ye" },
  { emoji: "🥦", name: "Brokoli", category: "cok_ye" },
  { emoji: "🍌", name: "Muz", category: "cok_ye" },
  { emoji: "🍅", name: "Domates", category: "cok_ye" },
  { emoji: "🥒", name: "Salatalık", category: "cok_ye" },
  { emoji: "💧", name: "Su", category: "cok_ye" },
  { emoji: "🥛", name: "Süt", category: "bazen" },
  { emoji: "🧀", name: "Peynir", category: "bazen" },
  { emoji: "🍞", name: "Ekmek", category: "bazen" },
  { emoji: "🥚", name: "Yumurta", category: "bazen" },
  { emoji: "🍯", name: "Bal", category: "bazen" },
  { emoji: "🍫", name: "Çikolata", category: "az_ye" },
  { emoji: "🍰", name: "Pasta", category: "az_ye" },
  { emoji: "🍔", name: "Hamburger", category: "az_ye" },
  { emoji: "🍟", name: "Patates Kızartması", category: "az_ye" },
  { emoji: "🍩", name: "Donut", category: "az_ye" },
  { emoji: "🍬", name: "Şeker", category: "az_ye" },
  { emoji: "🥤", name: "Gazlı İçecek", category: "az_ye" },
  { emoji: "🍪", name: "Kurabiye", category: "az_ye" },
]

const TOTAL = 10

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

interface Round {
  food: FoodDef
  choices: Category[]
}

function makeRounds(): Round[] {
  const picked = shuffle(FOODS).slice(0, TOTAL)
  const allCats: Category[] = ["cok_ye", "az_ye", "bazen"]
  return picked.map((food) => {
    const choices = shuffle(allCats)
    return { food, choices }
  })
}

export default function SaglikliTabak({ onGameEnd }: GameProps) {
  const router = useRouter()
  const config = getGame("saglikli-tabak")!

  const [rounds] = React.useState<Round[]>(makeRounds)
  const [idx, setIdx] = React.useState(0)
  const [correct, setCorrect] = React.useState(0)
  const [start] = React.useState(() => Date.now())
  const [elapsed, setElapsed] = React.useState(0)
  const [won, setWon] = React.useState(false)
  const [picked, setPicked] = React.useState<Category | null>(null)
  const [locked, setLocked] = React.useState(false)

  React.useEffect(() => {
    if (won) return
    const t = setInterval(() => setElapsed(Date.now() - start), 300)
    return () => clearInterval(t)
  }, [start, won])

  const round = rounds[idx]

  function handleAnswer(choice: Category) {
    if (locked) return
    const ok = choice === round.food.category
    setPicked(choice)
    setLocked(true)
    if (ok) {
      playCorrect()
      setCorrect((c) => c + 1)
    } else {
      playWrong()
    }
    setTimeout(() => {
      setPicked(null)
      setLocked(false)
      if (idx + 1 >= TOTAL) {
        const durationSec = Math.round((Date.now() - start) / 1000)
        finish(correct, durationSec)
      } else setIdx(idx + 1)
    }, 850)
  }

  function finish(finalCorrect: number, durationSec: number) {
    setWon(true)
    const result: GameResult = {
      gameId: "saglikli-tabak",
      score: finalCorrect * 10,
      correct: finalCorrect,
      total: TOTAL,
      durationSec,
      perfect: finalCorrect === TOTAL,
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
    { label: "Yiyecek", value: `${idx + 1}/${TOTAL}`, icon: "🍽️", tone: "gold" },
    { label: "Doğru", value: correct, icon: "✅", tone: "pink" },
  ]

  return (
    <>
      <GameShell
        title="Sağlıklı Tabağım"
        subtitle="Yiyeceği doğru gruba koy!"
        icon="🍽️"
        stats={stats}
        onBack={() => router.push("/games")}
      >
        <div className="surface-glass rounded-3xl p-6 text-center">
          <div className="mb-2 text-8xl animate-float">{round.food.emoji}</div>
          <p className="mb-1 text-xl font-bold text-white">{round.food.name}</p>
          <p className="mb-6 text-sm font-semibold text-[#b79cd6]">
            Bu yiyecek hangi grupta?
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {round.choices.map((cat) => {
              const meta = CATEGORIES[cat]
              const isPicked = picked === cat
              const isCorrect = cat === round.food.category
              const showState = locked
              return (
                <button
                  key={cat}
                  type="button"
                  disabled={locked}
                  onClick={() => handleAnswer(cat)}
                  className={cn(
                    "surface-glass touch-target min-h-[80px] rounded-2xl border-2 border-white/15 px-4 py-4 text-center transition-all",
                    "hover:-translate-y-0.5 hover:border-[var(--color-neon-cyan)] hover:shadow-lg",
                    showState && isCorrect && "border-[var(--color-success)] glow-cyan animate-pop",
                    showState &&
                      isPicked &&
                      !isCorrect &&
                      "border-[var(--color-danger)] bg-[var(--color-danger)]/35 animate-shake",
                    showState && !isCorrect && !isPicked && "opacity-40"
                  )}
                >
                  <div className="text-4xl">{meta.emoji}</div>
                  <div className="mt-1 text-lg font-extrabold text-white">{meta.label}</div>
                </button>
              )
            })}
          </div>
        </div>
      </GameShell>

      <WinModal
        open={won}
        onClose={() => router.push("/games")}
        onPlayAgain={() => router.refresh()}
        title="Sağlıklı yaşa! 🥗"
        subtitle={`${TOTAL} yiyeceğin ${correct}'sini doğru grupladın!`}
        stats={stats}
        reward={{ xp: reward.xp, coins: reward.coins }}
      />
    </>
  )
}

"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GameShell, ChoiceGrid, WinModal, type ScoreStat } from "@/components/game"
import { calculateReward, submitGameResult, getGame } from "@/games/registry"
import type { GameProps, GameResult } from "@/types/game"

/**
 * Trafik Dedektifi — Hayat Bilgisi dersi (subject: science).
 *
 * Ekranda bir trafik işareti (emoji) gösterilir. 3-4 anlamlı seçenekten
 * işaretin anlamını bul. MEB HB.2.2.3: Temel trafik işaret levhalarını tanıma.
 * Yıllık plan "Sağlığım ve Güvenliğim" temasıyla birebir eşleşir.
 *
 * Mekanik: ChoiceGrid (canlilar-siniflandirma ile aynı desen).
 */

interface SignDef {
  /** İşaret emoji/sembolü */
  emoji: string
  /** Doğru anlam (kısa) */
  meaning: string
}

/** ~16 temel trafik işareti — çocukların günlük hayatta karşılaşabileceği */
const SIGNS: SignDef[] = [
  { emoji: "🛑", meaning: "Dur" },
  { emoji: "⚠️", meaning: "Tehlike Uyarısı" },
  { emoji: "🚸", meaning: "Okul Geçidi" },
  { emoji: "🚥", meaning: "Trafik Işığı" },
  { emoji: "🚧", meaning: "Yol Çalışması" },
  { emoji: "🅿️", meaning: "Park Yeri" },
  { emoji: "⛔", meaning: "Girişi Olmayan Yol" },
  { emoji: "🚷", meaning: "Yaya Giremez" },
  { emoji: "🔀", meaning: "Yol Birleşiyor" },
  { emoji: "↩️", meaning: "Dönüş Yok" },
  { emoji: "🚹", meaning: "Erkek Tuvaleti" },
  { emoji: "🚺", meaning: "Kadın Tuvaleti" },
  { emoji: "♿", meaning: "Engelli Erişimi" },
  { emoji: "🚭", meaning: "Sigara İçilmez" },
  { emoji: "📵", meaning: "Telefon Yasak" },
  { emoji: "🚑", meaning: "Hastane" },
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
  sign: SignDef
  choices: string[]
}

function makeRounds(): Round[] {
  const picked = shuffle(SIGNS).slice(0, TOTAL)
  return picked.map((sign) => {
    const distractors = shuffle(SIGNS.filter((s) => s.meaning !== sign.meaning)).slice(0, 3)
    const choices = shuffle([sign.meaning, ...distractors.map((d) => d.meaning)])
    return { sign, choices }
  })
}

export default function TrafikDedektifi({ onGameEnd }: GameProps) {
  const router = useRouter()
  const config = getGame("trafik-dedektifi")!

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
      gameId: "trafik-dedektifi",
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
    { label: "İşaret", value: `${idx + 1}/${TOTAL}`, icon: "🚦", tone: "gold" },
    { label: "Doğru", value: correct, icon: "✅", tone: "pink" },
  ]

  return (
    <>
      <GameShell
        title="Trafik Dedektifi"
        subtitle="İşaretin anlamını bul!"
        icon="🚦"
        stats={stats}
        onBack={() => router.push("/games")}
      >
        <div className="surface-glass rounded-3xl p-6 text-center">
          <div className="mb-2 text-8xl animate-float">{round.sign.emoji}</div>
          <p className="mb-6 text-lg font-semibold text-[#b79cd6]">
            Bu işaret ne anlama geliyor?
          </p>
          <ChoiceGrid
            choices={round.choices}
            correct={round.sign.meaning}
            tone="green"
            onAnswer={handleAnswer}
          />
        </div>
      </GameShell>

      <WinModal
        open={won}
        onClose={() => router.push("/games")}
        onPlayAgain={() => router.refresh()}
        title="Trafik dedektifisin! 🚦"
        subtitle={`${TOTAL} işaretten ${correct}'sini bildin!`}
        stats={stats}
        reward={{ xp: reward.xp, coins: reward.coins }}
      />
    </>
  )
}

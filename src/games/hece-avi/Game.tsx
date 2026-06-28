"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GameShell, WinModal, type ScoreStat } from "@/components/game"
import { calculateReward, submitGameResult, getGame } from "@/games/registry"
import { playCorrect, playWrong } from "@/lib/sound"
import { cn } from "@/lib/utils"
import type { GameProps, GameResult } from "@/types/game"

/**
 * Hece Avı — heceleri doğru sıraya dizerek kelime oluştur.
 * Emoji ipucu verilir; karıştırılmış heceler sırayla dokunularak seçilir.
 * Yanlış hece → kırmızı yanıp söner, sıfırlanır. Türkçe hece bilgisi.
 */

interface WordDef {
  emoji: string
  syllables: string[] // doğru sıra
}

/**
 * Kelime havuzu — emoji ile eşleşmiş, DOĞRU hecelenmiş kelimeler.
 * Her oyunda buradan rastgele ROUND kadarı seçilir (çeşitlilik artar).
 *
 * Türkçe hece kuralı hatırlatma: iki ünlü arasında TEK ünsüz → sonraki heceye
 * (a-ra-ba), İKİ ünsüz → ayrılır (def-ter, as-lan, may-mun).
 * Yeni kelime eklerken bu kurala dikkat et.
 */
const WORD_POOL: WordDef[] = [
  { emoji: "🚗", syllables: ["A", "RA", "BA"] },   // araba
  { emoji: "📖", syllables: ["Kİ", "TAP"] },        // kitap
  { emoji: "🌸", syllables: ["Çİ", "ÇEK"] },        // çiçek
  { emoji: "⭐", syllables: ["YIL", "DIZ"] },        // yıldız
  { emoji: "🐟", syllables: ["BA", "LIK"] },        // balık
  { emoji: "✏️", syllables: ["KA", "LEM"] },        // kalem
  { emoji: "📓", syllables: ["DEF", "TER"] },       // defter (DÜZELTİLDİ: def-ter)
  { emoji: "🏫", syllables: ["O", "KUL"] },         // okul
  { emoji: "🍎", syllables: ["EL", "MA"] },         // elma
  { emoji: "🐱", syllables: ["KE", "Dİ"] },         // kedi
  { emoji: "🐶", syllables: ["KÖ", "PEK"] },        // köpek
  { emoji: "🦋", syllables: ["KE", "LE", "BEK"] },  // kelebek
  { emoji: "🚌", syllables: ["O", "TO", "BÜS"] },   // otobüs
  { emoji: "☀️", syllables: ["GÜ", "NEŞ"] },        // güneş
  { emoji: "🐝", syllables: ["A", "RI"] },          // arı
  { emoji: "🍓", syllables: ["Çİ", "LEK"] },        // çilek
  { emoji: "🥕", syllables: ["HA", "VUÇ"] },        // havuç
  { emoji: "🦁", syllables: ["AS", "LAN"] },        // aslan
  { emoji: "🚪", syllables: ["KA", "PI"] },         // kapı
  { emoji: "🧦", syllables: ["ÇO", "RAP"] },        // çorap
  { emoji: "🎈", syllables: ["BA", "LON"] },        // balon
  { emoji: "🐵", syllables: ["MAY", "MUN"] },       // maymun
  { emoji: "🐰", syllables: ["TAV", "ŞAN"] },       // tavşan
  { emoji: "🍋", syllables: ["Lİ", "MON"] },        // limon
  { emoji: "🍉", syllables: ["KAR", "PUZ"] },       // karpuz
]

/** Bir oyunda kaç kelime gösterilsin (havuzdan rastgele seçilir) */
const TOTAL = 8

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function HeceAvi({ onGameEnd }: GameProps) {
  const router = useRouter()
  const config = getGame("hece-avi")!

  // Bu oyunun kelimeleri: havuzdan rastgele TOTAL kadarı (her oyun farklı)
  const [words] = React.useState<WordDef[]>(() => shuffle(WORD_POOL).slice(0, TOTAL))
  const [idx, setIdx] = React.useState(0)
  const [shuffled, setShuffled] = React.useState<string[]>(() => shuffle(words[0].syllables))
  const [selected, setSelected] = React.useState<number[]>([]) // shuffled indisleri
  const [flash, setFlash] = React.useState<null | "ok" | "bad">(null)
  const [solved, setSolved] = React.useState(0)
  const [mistakes, setMistakes] = React.useState(0)
  const [start] = React.useState(() => Date.now())
  const [elapsed, setElapsed] = React.useState(0)
  const [won, setWon] = React.useState(false)

  React.useEffect(() => {
    if (won) return
    const t = setInterval(() => setElapsed(Date.now() - start), 300)
    return () => clearInterval(t)
  }, [start, won])

  const word = words[idx]

  function pick(tileIdx: number) {
    if (flash === "bad") return
    if (selected.includes(tileIdx)) return
    const nextSel = [...selected, tileIdx]
    const placedSyllable = shuffled[tileIdx]
    const expected = word.syllables[nextSel.length - 1]

    if (placedSyllable !== expected) {
      // Yanlış hece — ses + titreşim + kırmızı yanıp sönme
      playWrong()
      setFlash("bad")
      setMistakes((m) => m + 1)
      setTimeout(() => {
        setFlash(null)
        setSelected([])
      }, 600)
      return
    }

    setSelected(nextSel)
    if (nextSel.length === word.syllables.length) {
      // Kelime tamam — neşeli ses
      playCorrect()
      setFlash("ok")
      const finalSolved = solved + 1 // son kelime dahil (off-by-one düzeltmesi)
      setSolved(finalSolved)
      setTimeout(() => {
        setFlash(null)
        if (idx + 1 >= TOTAL) {
          const durationSec = Math.round((Date.now() - start) / 1000)
          finish(finalSolved, durationSec)
        } else {
          setIdx(idx + 1)
          setShuffled(shuffle(words[idx + 1].syllables))
          setSelected([])
        }
      }, 700)
    }
  }

  function finish(finalSolved: number, durationSec: number) {
    setWon(true)
    const result: GameResult = {
      gameId: "hece-avi",
      score: Math.max(0, finalSolved * 12 - mistakes * 4),
      correct: finalSolved,
      total: TOTAL,
      durationSec,
      perfect: mistakes === 0 && finalSolved === TOTAL,
      meta: { mistakes },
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
    score: Math.max(0, solved * 12 - mistakes * 4),
    correct: solved,
    total: TOTAL,
    durationSec,
    perfect: mistakes === 0 && solved === TOTAL,
  })

  const stats: ScoreStat[] = [
    { label: "Süre", value: fmt(elapsed), icon: "⏱️", tone: "cyan" },
    { label: "Kelime", value: `${idx + 1}/${TOTAL}`, icon: "🔤", tone: "gold" },
    { label: "Çözülen", value: solved, icon: "✅", tone: "pink" },
  ]

  return (
    <>
      <GameShell
        title="Hece Avı"
        subtitle="Heceleri sıraya diz!"
        icon="🔤"
        stats={stats}
        onBack={() => router.push("/games")}
      >
        <div className="surface-glass rounded-3xl p-6 text-center">
          {/* İpucu emoji */}
          <div className="mb-2 text-7xl animate-float">{word.emoji}</div>
          <p className="mb-4 text-sm font-semibold text-[#b79cd6]">
            Bu kelimeyi hecelerine ayır
          </p>

          {/* Çözüm barı */}
          <div
            className={cn(
              "mx-auto mb-6 flex min-h-[60px] max-w-md flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-3 transition-colors",
              flash === "ok"
                ? "border-[var(--color-success)]"
                : flash === "bad"
                ? "border-[var(--color-danger)]"
                : "border-white/20"
            )}
          >
            {selected.length === 0 && (
              <span className="text-sm text-[#b79cd6]">Aşağıdaki hecelere dokun ↓</span>
            )}
            {selected.map((tileIdx, i) => (
              <span
                key={i}
                className="rounded-xl bg-[var(--color-neon-pink)]/20 px-3 py-2 text-2xl font-extrabold text-white"
              >
                {shuffled[tileIdx]}
              </span>
            ))}
          </div>

          {/* Karıştırılmış hece karoları */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {shuffled.map((syl, tileIdx) => {
              const used = selected.includes(tileIdx)
              return (
                <button
                  key={tileIdx}
                  type="button"
                  disabled={used || flash === "bad"}
                  onClick={() => pick(tileIdx)}
                  className={cn(
                    "touch-target min-w-[72px] rounded-2xl border-2 px-4 py-4 text-3xl font-extrabold transition-all",
                    used
                      ? "border-white/5 bg-white/5 text-white/20"
                      : "border-[var(--color-neon-cyan)]/40 bg-white/10 text-white hover:-translate-y-0.5 hover:bg-white/20"
                  )}
                >
                  {syl}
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
        title="Harika! 🐝"
        subtitle={`${TOTAL} kelimeden ${solved}'sini oluşturdun!`}
        stats={stats}
        reward={{ xp: reward.xp, coins: reward.coins }}
      />
    </>
  )
}

"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GameShell, WinModal, type ScoreStat } from "@/components/game"
import { calculateReward, submitGameResult, getGame } from "@/games/registry"
import { playCorrect, playWrong } from "@/lib/sound"
import { cn } from "@/lib/utils"
import type { GameProps, GameResult } from "@/types/game"

/**
 * Nota Avı — Müzik dersi.
 *
 * Ekranda bir nota gösterilir (Do, Re, Mi, Fa, Sol, La, Si). 7 seçenekten
 * doğru adını seç. Nota ayrıca Web Audio API ile çalınır (sesli tanıma).
 * MEB Mü.2 kazanımları: nota dinleme/söyleme, nota tanıma.
 *
 * Ses motoru: lib/sound.ts'teki AudioContext kullanılır. Her notanın
 * frekansı sabittir (4. oktav) → ton() ile çalınır.
 */

interface NoteDef {
  /** Türkçe ad */
  name: string
  /** 4. oktav frekansı (Hz) — Web Audio ile çalmak için */
  freq: number
  /** Müzik işareti (nota) */
  symbol: string
}

/** 7 temel nota — Do majorskalası, 4. oktav frekansları */
const NOTES: NoteDef[] = [
  { name: "Do", freq: 261.63, symbol: "𝄞" },
  { name: "Re", freq: 293.66, symbol: "𝄞" },
  { name: "Mi", freq: 329.63, symbol: "𝄞" },
  { name: "Fa", freq: 349.23, symbol: "𝄞" },
  { name: "Sol", freq: 392.0, symbol: "𝄞" },
  { name: "La", freq: 440.0, symbol: "𝄞" },
  { name: "Si", freq: 493.88, symbol: "𝄞" },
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

/** Belirli bir notayı Web Audio ile çal (lib/sound.ts'ten bağımsız basit ton). */
function playNote(freq: number) {
  if (typeof window === "undefined") return
  try {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    // Var olan context'i bulmak yerine kendi context'imizi açalım — playNote
    // bir kullanıcı etkileşimi (butona basma) sonrası çağrıldığı için autoplay
    // politikasına takılmaz.
    const ac = new AC()
    if (ac.state === "suspended") void ac.resume()
    const osc = ac.createOscillator()
    const g = ac.createGain()
    osc.type = "triangle"
    osc.frequency.value = freq
    g.gain.setValueAtTime(0.2, ac.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.6)
    osc.connect(g).connect(ac.destination)
    osc.start()
    osc.stop(ac.currentTime + 0.6)
  } catch {
    /* AudioContext yoksa sessizce geç */
  }
}

interface Round {
  note: NoteDef
  choices: string[]
}

function makeRounds(): Round[] {
  const picked = shuffle(NOTES).slice(0, TOTAL)
  return picked.map((note) => {
    const distractors = shuffle(NOTES.filter((n) => n.name !== note.name)).slice(0, 6)
    const choices = shuffle([note.name, ...distractors.map((d) => d.name)])
    return { note, choices }
  })
}

export default function NotaAvi({ onGameEnd }: GameProps) {
  const router = useRouter()
  const config = getGame("nota-avi")!

  const [rounds] = React.useState<Round[]>(makeRounds)
  const [idx, setIdx] = React.useState(0)
  const [correct, setCorrect] = React.useState(0)
  const [mistakes, setMistakes] = React.useState(0)
  const [start] = React.useState(() => Date.now())
  const [elapsed, setElapsed] = React.useState(0)
  const [won, setWon] = React.useState(false)
  const [picked, setPicked] = React.useState<string | null>(null)
  const [locked, setLocked] = React.useState(false)

  React.useEffect(() => {
    if (won) return
    const t = setInterval(() => setElapsed(Date.now() - start), 300)
    return () => clearInterval(t)
  }, [start, won])

  // Her yeni turda notayı otomatik çal (sadece dış sistem efekti — setState yok)
  React.useEffect(() => {
    if (won) return
    playNote(rounds[idx].note.freq)
  }, [idx, won, rounds])

  const round = rounds[idx]

  function handleAnswer(choice: string) {
    if (locked) return
    const ok = choice === round.note.name
    setPicked(choice)
    setLocked(true)
    if (ok) {
      playCorrect()
      setCorrect((c) => c + 1)
    } else {
      playWrong()
      setMistakes((m) => m + 1)
    }
    setTimeout(() => {
      if (idx + 1 >= TOTAL) {
        const durationSec = Math.round((Date.now() - start) / 1000)
        finish(correct, durationSec)
      } else {
        // Sonraki tura geçerken cevap durumunu sıfırla (effect yerine burada)
        setPicked(null)
        setLocked(false)
        setIdx(idx + 1)
      }
    }, 900)
  }

  function finish(finalCorrect: number, durationSec: number) {
    setWon(true)
    const result: GameResult = {
      gameId: "nota-avi",
      score: Math.max(0, finalCorrect * 12 - mistakes * 3),
      correct: finalCorrect,
      total: TOTAL,
      durationSec,
      perfect: mistakes === 0 && finalCorrect === TOTAL,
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
    score: Math.max(0, correct * 12 - mistakes * 3),
    correct,
    total: TOTAL,
    durationSec,
    perfect: mistakes === 0 && correct === TOTAL,
  })

  const stats: ScoreStat[] = [
    { label: "Süre", value: fmt(elapsed), icon: "⏱️", tone: "cyan" },
    { label: "Nota", value: `${idx + 1}/${TOTAL}`, icon: "🎵", tone: "gold" },
    { label: "Doğru", value: correct, icon: "✅", tone: "pink" },
  ]

  return (
    <>
      <GameShell
        title="Nota Avı"
        subtitle="Notayı dinle, adını bul!"
        icon="🎵"
        stats={stats}
        onBack={() => router.push("/games")}
      >
        <div className="surface-glass rounded-3xl p-6 text-center">
          {/* Nota göstergesi */}
          <div className="mb-2 text-8xl animate-float">{round.note.symbol}</div>
          <p className="mb-4 text-sm font-semibold text-[#b79cd6]">
            Dinlediğin notanın adı ne?
          </p>

          {/* Tekrar dinle butonu */}
          <button
            type="button"
            onClick={() => playNote(round.note.freq)}
            className="mb-6 rounded-full border-2 border-[var(--color-neon-cyan)]/40 bg-white/10 px-5 py-2 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-white/20"
          >
            🔊 Tekrar Dinle
          </button>

          {/* 7 seçenek */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {round.choices.map((c) => {
              const isPicked = picked === c
              const isCorrect = c === round.note.name
              const showState = locked
              return (
                <button
                  key={c}
                  type="button"
                  disabled={locked}
                  onClick={() => handleAnswer(c)}
                  className={cn(
                    "surface-glass touch-target min-h-[64px] rounded-2xl border-2 border-white/15 px-4 py-4 text-center text-2xl font-extrabold text-white transition-all",
                    "hover:-translate-y-0.5 hover:border-[var(--color-neon-cyan)] hover:shadow-lg",
                    showState && isCorrect && "border-[var(--color-success)] glow-cyan animate-pop",
                    showState &&
                      isPicked &&
                      !isCorrect &&
                      "border-[var(--color-danger)] bg-[var(--color-danger)]/35 animate-shake",
                    showState && !isCorrect && !isPicked && "opacity-40"
                  )}
                >
                  {c}
                  {showState && isCorrect && <span className="ml-1">✓</span>}
                  {showState && isPicked && !isCorrect && <span className="ml-1">✗</span>}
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
        title="Müzik zekân var! 🎼"
        subtitle={`${TOTAL} notadan ${correct}'sini bildin!`}
        stats={stats}
        reward={{ xp: reward.xp, coins: reward.coins }}
      />
    </>
  )
}

"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GameShell, WinModal, type ScoreStat } from "@/components/game"
import { calculateReward, submitGameResult, getGame } from "@/games/registry"
import { playCorrect, playWrong } from "@/lib/sound"
import { cn } from "@/lib/utils"
import type { GameProps, GameResult } from "@/types/game"

/**
 * Şarkı Dizisi — Müzik dersi (subject: music).
 *
 * Bir melodi (3-5 nota dizisi) çalınır. Öğrenci notaları doğru sırada tıklar
 * (hafıza + sıralama). MEB Mü.2: Ritim, melodi takibi.
 *
 * Mekanik:
 *  1. "Dinle" → melodi çalınır (her nota sırayla, görsel vurgulanır)
 *  2. Öğrenci nota butonlarına sırayla tıklar
 *  3. Yanlış nota → sıfırlanır, hata sayar
 *  4. Tüm seri doğru → sonraki tur
 *
 * Ses: nota-avi ile aynı Web Audio deseni (her notanın frekansı).
 */

interface NoteDef {
  name: string
  freq: number
}

const NOTES: NoteDef[] = [
  { name: "Do", freq: 261.63 },
  { name: "Re", freq: 293.66 },
  { name: "Mi", freq: 329.63 },
  { name: "Fa", freq: 349.23 },
  { name: "Sol", freq: 392.0 },
  { name: "La", freq: 440.0 },
  { name: "Si", freq: 493.88 },
]

const TOTAL = 6 // 6 melodi

/** Belirli bir notayı Web Audio ile çal */
function playNote(freq: number) {
  if (typeof window === "undefined") return
  try {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    const ac = new AC()
    if (ac.state === "suspended") void ac.resume()
    const osc = ac.createOscillator()
    const g = ac.createGain()
    osc.type = "triangle"
    osc.frequency.value = freq
    g.gain.setValueAtTime(0.2, ac.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.5)
    osc.connect(g).connect(ac.destination)
    osc.start()
    osc.stop(ac.currentTime + 0.5)
  } catch {
    /* sessizce geç */
  }
}

interface Melody {
  notes: NoteDef[] // doğru sıra
}

/** Rastgele melodi üret — 3 notadan başlar, zorluk arttıkça uzar */
function makeMelodies(): Melody[] {
  const melodies: Melody[] = []
  for (let i = 0; i < TOTAL; i++) {
    const length = i < 2 ? 3 : i < 4 ? 4 : 5
    const notes: NoteDef[] = []
    for (let j = 0; j < length; j++) {
      notes.push(NOTES[Math.floor(Math.random() * NOTES.length)])
    }
    melodies.push({ notes })
  }
  return melodies
}

export default function SarkiDizisi({ onGameEnd }: GameProps) {
  const router = useRouter()
  const config = getGame("sarki-dizisi")!

  const [melodies] = React.useState<Melody[]>(makeMelodies)
  const [idx, setIdx] = React.useState(0)
  const [correct, setCorrect] = React.useState(0)
  const [mistakes, setMistakes] = React.useState(0)
  const [start] = React.useState(() => Date.now())
  const [elapsed, setElapsed] = React.useState(0)
  const [won, setWon] = React.useState(false)

  // Öğrencinin sırayla tıkladığı indisler (melody.notes'a göre)
  const [progress, setProgress] = React.useState(0)
  // Çalan notanın görsel vurgusu (melody dinlenirken)
  const [highlight, setHighlight] = React.useState<number | null>(null)
  // Hata yanıp sönmesi
  const [flash, setFlash] = React.useState<null | "ok" | "bad">(null)
  const [listening, setListening] = React.useState(false)

  React.useEffect(() => {
    if (won) return
    const t = setInterval(() => setElapsed(Date.now() - start), 300)
    return () => clearInterval(t)
  }, [start, won])

  const melody = melodies[idx]

  /** Melodiyi sırayla çal (nota nota, görsel vurgu ile) */
  async function playMelody() {
    if (listening) return
    setListening(true)
    setProgress(0)
    for (let i = 0; i < melody.notes.length; i++) {
      setHighlight(i)
      playNote(melody.notes[i].freq)
      await new Promise((r) => setTimeout(r, 650))
    }
    setHighlight(null)
    setListening(false)
  }

  // İlk turda ve her tur değişiminde melodiyi otomatik çal (sadece dış sistem
  // efekti — setState yok; playMelody kendi içinde progress'i sıfırlar)
  React.useEffect(() => {
    if (won) return
    const t = setTimeout(() => void playMelody(), 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, won])

  function handleNote(noteIdx: number) {
    if (listening || flash === "bad") return
    const note = NOTES[noteIdx]
    const expected = melody.notes[progress]

    if (note.name !== expected.name) {
      // Yanlış nota
      playWrong()
      setFlash("bad")
      setMistakes((m) => m + 1)
      setTimeout(() => {
        setFlash(null)
        setProgress(0)
      }, 700)
      return
    }

    // Doğru nota
    playNote(note.freq)
    const nextProgress = progress + 1
    setProgress(nextProgress)

    if (nextProgress === melody.notes.length) {
      // Melodi tamam
      playCorrect()
      setFlash("ok")
      const finalCorrect = correct + 1
      setCorrect(finalCorrect)
      setTimeout(() => {
        setFlash(null)
        if (idx + 1 >= TOTAL) {
          const durationSec = Math.round((Date.now() - start) / 1000)
          finish(finalCorrect, durationSec)
        } else setIdx(idx + 1)
      }, 900)
    }
  }

  function finish(finalCorrect: number, durationSec: number) {
    setWon(true)
    const result: GameResult = {
      gameId: "sarki-dizisi",
      score: Math.max(0, finalCorrect * 15 - mistakes * 3),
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
    score: Math.max(0, correct * 15 - mistakes * 3),
    correct,
    total: TOTAL,
    durationSec,
    perfect: mistakes === 0 && correct === TOTAL,
  })

  const stats: ScoreStat[] = [
    { label: "Süre", value: fmt(elapsed), icon: "⏱️", tone: "cyan" },
    { label: "Melodi", value: `${idx + 1}/${TOTAL}`, icon: "🎶", tone: "gold" },
    { label: "Çözülen", value: correct, icon: "✅", tone: "pink" },
  ]

  return (
    <>
      <GameShell
        title="Şarkı Dizisi"
        subtitle="Melodiyi dinle, sırayla çal!"
        icon="🎶"
        stats={stats}
        onBack={() => router.push("/games")}
      >
        <div className="surface-glass rounded-3xl p-6 text-center">
          {/* Melodi görseli — her nota bir daire, çalarken vurgulanır */}
          <p className="mb-3 text-sm font-semibold text-[#b79cd6]">
            {listening ? "🎧 Dinle..." : "Sırayla notalara dokun"}
          </p>
          <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
            {melody.notes.map((_, i) => (
              <div
                key={i}
                className={cn(
                  "grid h-12 w-12 place-items-center rounded-full border-2 text-lg font-bold transition-all",
                  highlight === i
                    ? "scale-125 border-[var(--color-neon-gold)] bg-[var(--color-neon-gold)]/40 text-white"
                    : i < progress
                    ? "border-[var(--color-success)] bg-[var(--color-success)]/20 text-white"
                    : "border-white/20 bg-white/5 text-white/40"
                )}
              >
                {i < progress ? "✓" : i + 1}
              </div>
            ))}
          </div>

          {/* Tekrar dinle */}
          <button
            type="button"
            disabled={listening}
            onClick={() => void playMelody()}
            className={cn(
              "mb-6 rounded-full border-2 px-5 py-2 text-sm font-bold transition-all",
              listening
                ? "border-white/10 bg-white/5 text-white/30"
                : "border-[var(--color-neon-cyan)]/40 bg-white/10 text-white hover:-translate-y-0.5 hover:bg-white/20"
            )}
          >
            🔊 Tekrar Dinle
          </button>

          {/* 7 nota butonu */}
          <div
            className={cn(
              "grid grid-cols-4 gap-3 sm:grid-cols-7",
              flash === "bad" && "animate-shake"
            )}
          >
            {NOTES.map((note, i) => (
              <button
                key={note.name}
                type="button"
                disabled={listening || flash === "bad"}
                onClick={() => handleNote(i)}
                className={cn(
                  "touch-target min-h-[64px] rounded-2xl border-2 px-2 py-4 text-xl font-extrabold transition-all",
                  "border-[var(--color-neon-pink)]/40 bg-white/10 text-white",
                  "hover:-translate-y-0.5 hover:bg-white/20"
                )}
              >
                {note.name}
              </button>
            ))}
          </div>
        </div>
      </GameShell>

      <WinModal
        open={won}
        onClose={() => router.push("/games")}
        onPlayAgain={() => router.refresh()}
        title="Müzik kulağın harika! 🎶"
        subtitle={`${TOTAL} melodiden ${correct}'sini doğru çaldın!`}
        stats={stats}
        reward={{ xp: reward.xp, coins: reward.coins }}
      />
    </>
  )
}

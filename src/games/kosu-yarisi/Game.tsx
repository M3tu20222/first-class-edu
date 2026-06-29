"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GameShell, WinModal, type ScoreStat } from "@/components/game"
import { calculateReward, submitGameResult, getGame } from "@/games/registry"
import { playCorrect, playWin } from "@/lib/sound"
import { cn } from "@/lib/utils"
import type { GameProps, GameResult } from "@/types/game"

/**
 * Koşu Yarışı — Beden Eğitimi dersi (subject: pe).
 *
 * "Hazır ol → koş!" geri sayımı, sonra süre dolana kadar hızlıca ekrana
 * tıkla/dokun (her tık = 1 adım). En çok adımı atan kazanır. MEB BEO.2.1:
 * tepki süresi, parmak koordinasyonu, dikkat.
 *
 * Pedagojik not: "Ekranda koşmak" fiziksel hareket değildir ama dikkat + tepki
 * hızı + eğlence sağlar. Aileye "gerçekten de bahçede koş" mesajı eklenir.
 *
 * Mekanik: geri sayım (3-2-1) → 10 saniyelik tıklama penceresi → sonuç.
 * Zamanlama useRef + setTimeout zinciriyle yönetilir (effect cascade'siz).
 */

type Phase = "ready" | "countdown" | "running" | "done"

const RUN_DURATION_SEC = 10
const TOTAL_TARGET = 60 // "kusursuz" eşiği (60+ adım = perfect)

export default function KosuYarisi({ onGameEnd }: GameProps) {
  const router = useRouter()
  const config = getGame("kosu-yarisi")!

  const [phase, setPhase] = React.useState<Phase>("ready")
  const [countdown, setCountdown] = React.useState(3)
  const [steps, setSteps] = React.useState(0)
  const [timeLeft, setTimeLeft] = React.useState(RUN_DURATION_SEC)
  const [start] = React.useState(() => Date.now())
  const [elapsed, setElapsed] = React.useState(0)
  const [won, setWon] = React.useState(false)

  // Zamanlayıcıları tut — temizleme için
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])
  function clearTimers() {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  function later(fn: () => void, ms: number) {
    const t = setTimeout(fn, ms)
    timers.current.push(t)
  }

  React.useEffect(() => {
    return clearTimers
  }, [])

  // Toplam süre sayacı (görsel için) — sadece harici senkronizasyon, setState
  // callback içinde, cascade değil
  React.useEffect(() => {
    if (won) return
    const t = setInterval(() => setElapsed(Date.now() - start), 300)
    return () => clearInterval(t)
  }, [start, won])

  // En güncel steps değerini ref'te tut (timer callback'leri eski değer
  // okumasın diye)
  const stepsRef = React.useRef(0)
  React.useEffect(() => {
    stepsRef.current = steps
  }, [steps])

  function startRace() {
    clearTimers()
    setPhase("countdown")
    setSteps(0)
    stepsRef.current = 0
    setTimeLeft(RUN_DURATION_SEC)

    // 3-2-1-Koş geri sayımı (her biri 800ms)
    setCountdown(3)
    later(() => setCountdown(2), 800)
    later(() => setCountdown(1), 1600)
    later(() => {
      setCountdown(0) // "Koş!"
      setPhase("running")
      runLoop(RUN_DURATION_SEC)
    }, 2400)
  }

  /** Koşu süresi döngüsü — saniye saniye azalt, bitince finish */
  function runLoop(remaining: number) {
    if (remaining <= 0) {
      finish()
      return
    }
    setTimeLeft(remaining)
    later(() => runLoop(remaining - 1), 1000)
  }

  function step() {
    if (phase !== "running") return
    const next = stepsRef.current + 1
    stepsRef.current = next
    setSteps(next)
    // Her 10 adımda bir küçük ses geri bildirimi (çok sık olmasın)
    if (next % 10 === 0) playCorrect()
  }

  function finish() {
    setPhase("done")
    setWon(true)
    playWin()
    const finalSteps = stepsRef.current
    const result: GameResult = {
      gameId: "kosu-yarisi",
      score: finalSteps,
      correct: Math.min(finalSteps, TOTAL_TARGET),
      total: TOTAL_TARGET,
      durationSec: RUN_DURATION_SEC,
      perfect: finalSteps >= TOTAL_TARGET,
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
    score: steps,
    correct: Math.min(steps, TOTAL_TARGET),
    total: TOTAL_TARGET,
    durationSec,
    perfect: steps >= TOTAL_TARGET,
  })

  const stats: ScoreStat[] = [
    { label: "Süre", value: fmt(elapsed), icon: "⏱️", tone: "cyan" },
    { label: "Adım", value: steps, icon: "👣", tone: "gold" },
    { label: "Kalan", value: phase === "running" ? `${timeLeft}s` : "—", tone: "pink" },
  ]

  return (
    <>
      <GameShell
        title="Koşu Yarışı"
        subtitle="Hızlıca dokun, adımları topla!"
        icon="🏃"
        stats={stats}
        onBack={() => router.push("/games")}
      >
        <div className="surface-glass rounded-3xl p-6 text-center">
          {phase === "ready" && (
            <div className="py-8">
              <div className="mb-4 text-8xl animate-bounce-soft">🏃</div>
              <p className="mb-2 text-2xl font-bold text-white">Koşu Yarışı!</p>
              <p className="mb-6 text-sm text-[#b79cd6]">
                {RUN_DURATION_SEC} saniye boyunca ekrana hızlıca dokun. Her dokunuş
                bir adım!
              </p>
              <button
                type="button"
                onClick={startRace}
                className="rounded-full border-2 border-[var(--color-neon-gold)] bg-[var(--color-neon-gold)]/20 px-8 py-3 text-lg font-extrabold text-white transition-all hover:-translate-y-0.5 hover:bg-[var(--color-neon-gold)]/30"
              >
                🏁 Başla!
              </button>
            </div>
          )}

          {phase === "countdown" && (
            <div className="py-12">
              <p className="mb-4 text-lg font-semibold text-[#b79cd6]">Hazır ol...</p>
              <div className="text-9xl font-extrabold text-gradient-gold animate-pop">
                {countdown > 0 ? countdown : "Koş!"}
              </div>
            </div>
          )}

          {phase === "running" && (
            <div>
              <div className="mb-4 flex items-center justify-center gap-4">
                <span className="text-sm font-bold text-[#b79cd6]">Kalan süre:</span>
                <span
                  className={cn(
                    "text-3xl font-extrabold",
                    timeLeft <= 3 ? "text-[var(--color-danger)]" : "text-white"
                  )}
                >
                  {timeLeft}s
                </span>
              </div>
              <div className="mb-4 text-6xl font-extrabold text-gradient-pink">{steps}</div>
              <p className="mb-4 text-xs text-[#b79cd6]">adım</p>
              <button
                type="button"
                onClick={step}
                className="touch-target mx-auto block min-h-[200px] w-full max-w-md rounded-3xl border-4 border-[var(--color-neon-pink)] bg-gradient-to-br from-pink-500/30 to-rose-500/30 text-6xl transition-transform active:scale-95"
              >
                👟<br />
                <span className="text-2xl font-extrabold text-white">DOKUN!</span>
              </button>
            </div>
          )}

          {phase === "done" && (
            <div className="py-8">
              <div className="mb-4 text-8xl animate-bounce-soft">🏁</div>
              <p className="mb-2 text-xl font-bold text-white">Yarış bitti!</p>
              <p className="text-sm text-[#b79cd6]">
                Toplam adım: <span className="font-bold text-white">{steps}</span>
              </p>
            </div>
          )}
        </div>
      </GameShell>

      <WinModal
        open={won}
        onClose={() => router.push("/games")}
        onPlayAgain={() => router.refresh()}
        title="Koştun, başardın! 🏃"
        subtitle={`${RUN_DURATION_SEC} saniyede ${steps} adım attın!`}
        stats={stats}
        reward={{ xp: reward.xp, coins: reward.coins }}
      />
    </>
  )
}

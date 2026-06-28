"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { subjectLabels } from "@/games/registry"
import { getGame } from "@/games/registry"
import type { ChildStats, ChildProfile } from "@/types/child"

/**
 * /ogrenci/ilerleme — çocuğun kendi ilerleme paneli (motivasyon).
 * Toplam oyun, doğruluk, en iyi skor, ders dağılımı, oyun başına en iyiler.
 */

export default function ProgressPage() {
  const router = useRouter()
  const [child, setChild] = useState<ChildProfile | null>(null)
  const [stats, setStats] = useState<ChildStats | null>(null)
  const [loaded, setLoaded] = useState(false)

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/child/stats")
      if (!res.ok) {
        router.replace("/parent/play")
        return
      }
      const data = await res.json()
      setChild(data.child)
      setStats(data.stats)
    } finally {
      setLoaded(true)
    }
  }, [router])

  useEffect(() => {
    load()
  }, [load])

  if (!loaded || !child || !stats) {
    return (
      <div className="theme-neon grid min-h-[100dvh] place-items-center text-[#b79cd6]">
        Yükleniyor...
      </div>
    )
  }

  const accuracyPct = Math.round((stats.accuracy ?? 0) * 100)
  const subjectEntries = Object.entries(stats.bySubject).sort((a, b) => b[1].xp - a[1].xp)
  const gameEntries = Object.entries(stats.byGame).sort((a, b) => b[1].bestScore - a[1].bestScore)

  const big = [
    { label: "Oynanan Oyun", value: stats.totalGames, icon: "🎮", tone: "pink" },
    { label: "Doğruluk", value: `%${accuracyPct}`, icon: "🎯", tone: "cyan" },
    { label: "En İyi Skor", value: stats.bestScore, icon: "⭐", tone: "gold" },
    { label: "Doğru Cevap", value: stats.totalCorrect, icon: "✅", tone: "green" },
  ]

  return (
    <div className="theme-neon min-h-[100dvh]">
      <header className="border-b border-white/10 bg-black/30 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4">
          <Link
            href="/ogrenci"
            className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
          >
            ← Yuva
          </Link>
          <h1 className="text-gradient-pink text-2xl font-bold">📊 İlerlemem</h1>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {/* Büyük istatistikler */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {big.map((s) => (
            <div key={s.label} className="surface-glass rounded-3xl p-5 text-center">
              <div className="mb-1 text-3xl">{s.icon}</div>
              <div
                className={`text-3xl font-extrabold ${
                  s.tone === "pink"
                    ? "text-[var(--color-neon-pink)]"
                    : s.tone === "cyan"
                    ? "text-[var(--color-neon-cyan)]"
                    : s.tone === "gold"
                    ? "text-[var(--color-neon-gold)]"
                    : "text-[var(--color-success)]"
                }`}
              >
                {s.value}
              </div>
              <div className="text-xs text-[#b79cd6]">{s.label}</div>
            </div>
          ))}
        </div>

        {stats.totalGames === 0 ? (
          <div className="surface-glass rounded-3xl p-10 text-center">
            <div className="mb-3 text-6xl">🚀</div>
            <p className="text-lg font-semibold text-white">Henüz oyun oynamadın!</p>
            <p className="mt-1 text-sm text-[#b79cd6]">
              İlk oyununu oyna, ilerlemen burada görünsün.
            </p>
            <Link
              href="/oyun"
              className="mt-5 inline-block rounded-full bg-gradient-to-r from-[var(--color-neon-pink)] to-[var(--color-neon-purple)] px-6 py-3 font-bold text-white"
            >
              🎮 Oynamaya Başla
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Ders bazında */}
            <section className="surface-glass rounded-3xl p-5">
              <h2 className="mb-4 text-lg font-bold text-white">📚 Derslere Göre</h2>
              <div className="flex flex-col gap-3">
                {subjectEntries.map(([subject, data]) => {
                  const max = Math.max(...subjectEntries.map(([, d]) => d.xp), 1)
                  const pct = Math.round((data.xp / max) * 100)
                  return (
                    <div key={subject}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="font-semibold text-white">
                          {subjectLabels[subject as keyof typeof subjectLabels] ?? subject}
                        </span>
                        <span className="text-[#b79cd6]">{data.count} oyun · ⭐ {data.xp}</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[var(--color-neon-cyan)] to-[var(--color-neon-pink)]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* Oyun başına en iyi */}
            <section className="surface-glass rounded-3xl p-5">
              <h2 className="mb-4 text-lg font-bold text-white">🏅 En İyi Skorların</h2>
              <div className="flex flex-col gap-3">
                {gameEntries.map(([gameId, data]) => {
                  const g = getGame(gameId)
                  return (
                    <div
                      key={gameId}
                      className="flex items-center gap-3 rounded-2xl bg-white/5 p-3"
                    >
                      <span className="text-2xl">{g?.icon ?? "🎮"}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">
                          {g?.name ?? gameId}
                        </p>
                        <p className="text-xs text-[#b79cd6]">{data.count} kez oynadın</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[var(--color-neon-gold)]/20 px-3 py-1 text-sm font-bold text-amber-300">
                        🏆 {data.bestScore}
                      </span>
                    </div>
                  )
                })}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  )
}

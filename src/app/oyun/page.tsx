"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { getAllGames, subjectLabels, colorClasses } from "@/games/registry"
import { XPBar } from "@/components/gamification"
import type { ChildProfile } from "@/types/child"

/**
 * /oyun — çocuk oyun hub'ı (neon tema).
 * Aktif çocuk (cookie) kimliği + XP barı + oyun ızgarası.
 * Aktif çocuk yoksa → /parent/play ("Kim oynuyor?") seçimine yönlendir.
 */
export default function KidsHubPage() {
  const router = useRouter()
  const [child, setChild] = useState<ChildProfile | null>(null)
  const [screenTime, setScreenTime] = useState<{
    locked: boolean
    usedSec?: number
    limitSec?: number
  } | null>(null)
  const [loaded, setLoaded] = useState(false)
  const games = getAllGames()

  const loadChild = useCallback(async () => {
    try {
      const res = await fetch("/api/parent/active-child")
      const data = await res.json()
      if (!data.child) {
        router.replace("/parent/play")
        return
      }
      setChild(data.child as ChildProfile)
      setScreenTime(data.screenTime ?? null)
    } finally {
      setLoaded(true)
    }
  }, [router])

  useEffect(() => {
    loadChild()
  }, [loadChild])

  // Oyundan dönünce XP'yi tazele
  useEffect(() => {
    const onFocus = () => loadChild()
    window.addEventListener("focus", onFocus)
    return () => window.removeEventListener("focus", onFocus)
  }, [loadChild])

  async function handleExit() {
    await fetch("/api/parent/active-child", { method: "DELETE" })
    router.push("/parent")
  }

  if (!loaded || !child) {
    return (
      <div className="theme-neon grid min-h-[100dvh] place-items-center text-[#b79cd6]">
        Yükleniyor...
      </div>
    )
  }

  // Ekran süresi limiti dolduysa → kilitle
  if (screenTime?.locked) {
    const usedMin = Math.round((screenTime.usedSec ?? 0) / 60)
    const limitMin = Math.round((screenTime.limitSec ?? 0) / 60)
    return (
      <div className="theme-neon grid min-h-[100dvh] place-items-center p-6 text-center">
        <div className="surface-glass max-w-md rounded-3xl p-10">
          <div className="mb-4 text-7xl animate-float">🌟</div>
          <h1 className="text-gradient-gold mb-3 text-3xl font-bold">
            Bugünlük bu kadar!
          </h1>
          <p className="mb-2 text-[#b79cd6]">
            Bugün {usedMin}/{limitMin} dakika oynadın. Harika bir iş çıkardın! 🎉
          </p>
          <p className="mb-6 text-sm text-[#b79cd6]">
            Yarın serini sürdürmek için geri gel 🔥
          </p>
          <Link
            href="/ogrenci"
            className="inline-block rounded-full bg-gradient-to-r from-[var(--color-neon-pink)] to-[var(--color-neon-purple)] px-6 py-3 font-bold text-white"
          >
            🏠 Yuvaya Dön
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="theme-neon min-h-[100dvh]">
      {/* Üst: çocuk kimliği */}
      <header className="border-b border-white/10 bg-black/30 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-4">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10 text-3xl">
            {child.avatar}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate text-xl font-bold text-white">{child.name}</span>
              <span className="rounded-full bg-[var(--color-neon-pink)]/20 px-2 py-0.5 text-xs font-semibold text-pink-300">
                🔥 {child.streak?.count ?? 0} gün
              </span>
              <span className="rounded-full bg-[var(--color-neon-gold)]/20 px-2 py-0.5 text-xs font-semibold text-amber-300">
                🪙 {child.coins ?? 0}
              </span>
            </div>
            <div className="mt-1">
              <XPBar xp={child.xp ?? 0} />
            </div>
          </div>
          <Link
            href="/ogrenci"
            className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
          >
            🏠 Yuva
          </Link>
          <button
            onClick={handleExit}
            className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
          >
            Çıkış
          </button>
        </div>
      </header>

      {/* Oyunlar */}
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-gradient-pink mb-6 text-center text-3xl font-bold sm:text-4xl">
          Bir oyun seç {child.name.split(" ")[0]}! 🎮
        </h1>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => (
            <Link
              key={game.id}
              href={`/oyun/${game.id}`}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-card/60 p-6 backdrop-blur transition-all hover:-translate-y-1 hover:border-[var(--color-neon-pink)]/50 hover:shadow-2xl hover:shadow-pink-500/20"
            >
              <div
                className={`mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br ${colorClasses[game.color]} text-4xl shadow-lg transition-transform group-hover:scale-110 group-hover:rotate-6`}
              >
                {game.icon}
              </div>
              <h2 className="text-xl font-bold text-white">{game.name}</h2>
              {game.tagline && (
                <p className="text-gradient-gold text-sm font-semibold">{game.tagline}</p>
              )}
              <p className="mt-1 text-sm text-[#b79cd6]">{game.description}</p>
              <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3 text-xs">
                <span className="text-amber-300">⭐ {game.baseXp} XP</span>
                <span className="text-amber-200">🪙 {game.baseCoins ?? 0}</span>
                <span className="ml-auto text-[#b79cd6]">{subjectLabels[game.subject]}</span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}

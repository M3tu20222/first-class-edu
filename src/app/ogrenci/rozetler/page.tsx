"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { AchievementBadge } from "@/components/gamification"
import { BADGES } from "@/lib/badges"
import type { ChildProfile } from "@/types/child"

/**
 * /ogrenci/rozetler — rozet koleksiyonu.
 * Tüm rozetler grid'de; kazananlar renkli parıltılı, kilitliler silüet "???".
 */

export default function BadgeCollectionPage() {
  const router = useRouter()
  const [child, setChild] = useState<ChildProfile | null>(null)
  const [loaded, setLoaded] = useState(false)

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/parent/active-child")
      const data = await res.json()
      if (!data.child) {
        router.replace("/parent/play")
        return
      }
      setChild(data.child as ChildProfile)
    } finally {
      setLoaded(true)
    }
  }, [router])

  useEffect(() => {
    load()
  }, [load])

  if (!loaded || !child) {
    return (
      <div className="theme-neon grid min-h-[100dvh] place-items-center text-[#b79cd6]">
        Yükleniyor...
      </div>
    )
  }

  const earned = new Set(child.badgeIds ?? [])
  const earnedCount = BADGES.filter((b) => earned.has(b.id)).length

  // Nadirliğe göre grupla
  const rarityLabel = { common: "Yaygın", rare: "Nadir", epic: "Epik", legendary: "Efsanevi" }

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
          <h1 className="text-gradient-gold text-2xl font-bold">🏆 Rozetlerim</h1>
          <span className="ml-auto rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-white">
            {earnedCount}/{BADGES.length}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <p className="mb-8 text-center text-[#b79cd6]">
          Oynadıkça yeni rozetler kazanırsın! {BADGES.length - earnedCount} rozet seni bekliyor.
        </p>

        <div className="surface-glass grid grid-cols-2 gap-6 rounded-3xl p-6 sm:grid-cols-3 md:grid-cols-4">
          {BADGES.map((b) => (
            <AchievementBadge
              key={b.id}
              badge={b}
              earned={earned.has(b.id)}
              size="md"
            />
          ))}
        </div>

        {/* Nadirlik açıklaması */}
        <div className="mt-8 flex flex-wrap justify-center gap-3 text-xs text-[#b79cd6]">
          {(["common", "rare", "epic", "legendary"] as const).map((r) => (
            <span
              key={r}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1"
            >
              {rarityLabel[r]}
            </span>
          ))}
        </div>
      </main>
    </div>
  )
}

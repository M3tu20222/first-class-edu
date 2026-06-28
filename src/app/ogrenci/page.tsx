"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { XPBar, RewardChest } from "@/components/gamification"
import { BADGES, getBadge } from "@/lib/badges"
import type { ChildProfile } from "@/types/child"

/**
 * /ogrenci — "Yuva" ana ekranı. Çocuğun kişisel merkezi (Faz 3).
 * Avatar + XP/seri/jeton + günlük görevler + son rozetler + navigasyon.
 * Aktif çocuk (cookie) yoksa → "Kim oynuyor?" seçimine yönlendir.
 */

interface QuestView {
  def: { id: string; label: string; icon: string; type: string; goal: number; rewardCoins: number }
  progress: number
  claimed: boolean
  complete: boolean
}

export default function YuvaPage() {
  const router = useRouter()
  const [child, setChild] = useState<ChildProfile | null>(null)
  const [quests, setQuests] = useState<QuestView[]>([])
  const [coins, setCoins] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [showLevelChest, setShowLevelChest] = useState(false)

  const load = useCallback(async () => {
    try {
      const [childRes, questRes] = await Promise.all([
        fetch("/api/parent/active-child"),
        fetch("/api/child/quests"),
      ])
      const childData = await childRes.json()
      if (!childData.child) {
        router.replace("/parent/play")
        return
      }
      const c = childData.child as ChildProfile
      // Seviye atlama tespiti (localStorage ile)
      const key = `yuva_level_${c._id}`
      const prev = Number(typeof window !== "undefined" ? localStorage.getItem(key) : 0)
      if (prev && c.level > prev) setShowLevelChest(true)
      if (typeof window !== "undefined") localStorage.setItem(key, String(c.level))

      setChild(c)
      setCoins(c.coins ?? 0)
      if (questRes.ok) {
        const qd = await questRes.json()
        setQuests(qd.quests ?? [])
        setCoins(qd.coins ?? c.coins ?? 0)
      }
    } finally {
      setLoaded(true)
    }
  }, [router])

  useEffect(() => {
    load()
  }, [load])

  // Oyundan dönünce tazele
  useEffect(() => {
    const onFocus = () => load()
    window.addEventListener("focus", onFocus)
    return () => window.removeEventListener("focus", onFocus)
  }, [load])

  async function claim(q: QuestView) {
    const res = await fetch("/api/child/quests/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ defId: q.def.id }),
    })
    if (res.ok) {
      const data = await res.json()
      setCoins(data.coins)
      setQuests((prev) =>
        prev.map((x) => (x.def.id === q.def.id ? { ...x, claimed: true } : x))
      )
    }
  }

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

  const earnedBadges = (child.badgeIds ?? [])
    .map((id) => getBadge(id))
    .filter(Boolean)
    .slice(-6)
    .reverse()

  const navCards = [
    { href: "/oyun", icon: "🎮", label: "Oyna", desc: "Oyun seç", color: "from-pink-500 to-rose-500" },
    { href: "/ogrenci/rozetler", icon: "🏆", label: "Rozetlerim", desc: `${earnedBadges.length}/${BADGES.length}`, color: "from-amber-400 to-orange-500" },
    { href: "/ogrenci/ilerleme", icon: "📊", label: "İlerlemem", desc: "Başarıların", color: "from-cyan-400 to-blue-500" },
    { href: "/ogrenci/dukkan", icon: "🛍️", label: "Dükkan", desc: `${coins} jeton`, color: "from-purple-500 to-fuchsia-500" },
  ]

  return (
    <div className="theme-neon min-h-[100dvh]">
      {/* Üst: çocuk kimliği */}
      <header className="border-b border-white/10 bg-black/30 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-4">
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-white/10 text-4xl animate-bounce-soft">
            {child.avatar}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="truncate text-xl font-bold text-white">{child.name}</span>
              <span className="rounded-full bg-[var(--color-neon-pink)]/20 px-2 py-0.5 text-xs font-semibold text-pink-300">
                🔥 {child.streak?.count ?? 0} gün
              </span>
              <span className="rounded-full bg-[var(--color-neon-gold)]/20 px-2 py-0.5 text-xs font-semibold text-amber-300">
                🪙 {coins}
              </span>
            </div>
            <div className="mt-1">
              <XPBar xp={child.xp ?? 0} />
            </div>
          </div>
          <button
            onClick={handleExit}
            className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
          >
            Çıkış
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {/* Karşılama */}
        <h1 className="text-gradient-pink mb-6 text-center text-3xl font-bold sm:text-4xl">
          Yuva 🏠
        </h1>

        {/* Navigasyon kartları */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {navCards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-card/60 p-5 backdrop-blur transition-all hover:-translate-y-1 hover:border-white/30"
            >
              <div
                className={`mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${card.color} text-3xl shadow-lg transition-transform group-hover:scale-110`}
              >
                {card.icon}
              </div>
              <p className="text-lg font-bold text-white">{card.label}</p>
              <p className="text-xs text-[#b79cd6]">{card.desc}</p>
            </Link>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Günlük görevler */}
          <section className="surface-glass rounded-3xl p-5">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
              📅 Günlük Görevler
            </h2>
            <div className="flex flex-col gap-3">
              {quests.length === 0 && (
                <p className="text-sm text-[#b79cd6]">Bugünlük görev yakında...</p>
              )}
              {quests.map((q) => (
                <QuestRow key={q.def.id} q={q} onClaim={() => claim(q)} />
              ))}
            </div>
          </section>

          {/* Son rozetler */}
          <section className="surface-glass rounded-3xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-bold text-white">🏆 Rozetlerim</h2>
              <Link href="/ogrenci/rozetler" className="text-xs text-[var(--color-neon-cyan)] hover:underline">
                Tümü →
              </Link>
            </div>
            {earnedBadges.length === 0 ? (
              <div className="py-6 text-center">
                <p className="mb-2 text-4xl">🎖️</p>
                <p className="text-sm text-[#b79cd6]">
                  İlk rozetini kazanmak için bir oyun oyna!
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                {earnedBadges.map((b) => (
                  <div
                    key={b!.id}
                    className="flex flex-col items-center rounded-2xl bg-white/5 p-3"
                    title={b!.description}
                  >
                    <span className="text-4xl animate-bounce-soft">{b!.icon}</span>
                    <span className="mt-1 text-xs font-semibold text-white">{b!.name}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* CTA: oyna */}
        <div className="mt-8 text-center">
          <Link
            href="/oyun"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--color-neon-pink)] to-[var(--color-neon-purple)] px-8 py-4 text-lg font-bold text-white shadow-lg shadow-pink-500/30 transition-transform hover:scale-105"
          >
            🎮 Hadi Oynayalım!
          </Link>
        </div>
      </main>

      {/* Seviye atlama sandığı */}
      {showLevelChest && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4 backdrop-blur">
          <div className="surface-glass w-full max-w-sm rounded-3xl p-8 text-center">
            <RewardChest
              reward={{ coins: 50 }}
              reason={`Seviye ${child.level}'e ulaştın!`}
              onOpen={() => setShowLevelChest(false)}
            />
            <button
              onClick={() => setShowLevelChest(false)}
              className="mt-4 text-sm text-[#b79cd6] hover:text-white"
            >
              Devam et
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Tek görev satırı (claim akışlı) */
function QuestRow({ q, onClaim }: { q: QuestView; onClaim: () => void }) {
  const pct = Math.min(100, (q.progress / q.def.goal) * 100)
  return (
    <div
      className={`flex items-center gap-3 rounded-2xl border-2 p-3 transition-all ${
        q.claimed
          ? "border-emerald-500/40 bg-emerald-500/5"
          : q.complete
          ? "border-[var(--color-neon-gold)]/60 bg-amber-500/5 glow-gold"
          : "border-white/10 bg-white/5"
      }`}
    >
      <div
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl ${
          q.claimed ? "bg-emerald-500/20" : "bg-white/10"
        }`}
      >
        {q.claimed ? "✅" : q.def.icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className={`truncate text-sm font-semibold text-white ${q.claimed && "opacity-60"}`}>
            {q.def.label}
          </p>
          <span className="shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-300">
            🪙 {q.def.rewardCoins}
          </span>
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--color-neon-gold)] to-[var(--color-neon-pink)] transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="shrink-0 text-[10px] text-[#b79cd6]">
            {q.progress}/{q.def.goal}
          </span>
        </div>
      </div>
      {q.complete && !q.claimed && (
        <button
          onClick={onClaim}
          className="shrink-0 rounded-full bg-gradient-to-r from-[var(--color-neon-gold)] to-amber-400 px-3 py-1.5 text-xs font-bold text-amber-950 active:scale-95"
        >
          Topla
        </button>
      )}
    </div>
  )
}

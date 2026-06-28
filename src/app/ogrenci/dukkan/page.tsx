"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"
import type { ShopItemDef } from "@/types/child"

/**
 * /ogrenci/dukkan — jetonla avatar/tema satın alma.
 * Satın al → envantere eklenir + jeton düşer.
 * Avatarlar kuşanılabilir (çocuğun görsel avatarı değişir).
 */

interface ShopItem extends ShopItemDef {
  owned: boolean
}
interface ShopData {
  items: ShopItem[]
  coins: number
  ownedAvatarEmojis: string[]
}

const rarityRing: Record<string, string> = {
  common: "ring-white/20",
  rare: "ring-[var(--color-neon-cyan)]/50",
  epic: "ring-[var(--color-neon-purple)]/60",
}

export default function ShopPage() {
  const router = useRouter()
  const [data, setData] = useState<ShopData | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const [currentAvatar, setCurrentAvatar] = useState<string>("")
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const load = useCallback(async () => {
    try {
      const [shopRes, childRes] = await Promise.all([
        fetch("/api/child/shop"),
        fetch("/api/parent/active-child"),
      ])
      if (shopRes.ok) {
        const d = (await shopRes.json()) as ShopData
        setData(d)
      }
      if (childRes.ok) {
        const c = await childRes.json()
        if (!c.child) {
          router.replace("/parent/play")
          return
        }
        setCurrentAvatar(c.child.avatar)
      }
    } finally {
      setLoaded(true)
    }
  }, [router])

  useEffect(() => {
    load()
  }, [load])

  async function buy(item: ShopItem) {
    setBusy(item.id)
    setMsg(null)
    const res = await fetch("/api/child/shop/buy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId: item.id }),
    })
    const d = await res.json()
    if (res.ok) {
      setData((prev) =>
        prev
          ? {
              ...prev,
              coins: d.coins,
              items: prev.items.map((i) =>
                i.id === item.id ? { ...i, owned: true } : i
              ),
              ownedAvatarEmojis:
                item.category === "avatar"
                  ? [...prev.ownedAvatarEmojis, item.emoji]
                  : prev.ownedAvatarEmojis,
            }
          : prev
      )
      setMsg({ ok: true, text: `${item.emoji} ${item.name} satın alındı!` })
    } else {
      setMsg({ ok: false, text: d.error ?? "Satın alınamadı" })
    }
    setBusy(null)
  }

  async function equip(emoji: string) {
    setBusy(`equip-${emoji}`)
    setMsg(null)
    const res = await fetch("/api/child/avatar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emoji }),
    })
    if (res.ok) {
      setCurrentAvatar(emoji)
      setMsg({ ok: true, text: "Avatarın güncellendi! 🎉" })
    } else {
      setMsg({ ok: false, text: "Kuşanılamadı" })
    }
    setBusy(null)
  }

  if (!loaded || !data) {
    return (
      <div className="theme-neon grid min-h-[100dvh] place-items-center text-[#b79cd6]">
        Yükleniyor...
      </div>
    )
  }

  const avatars = data.items.filter((i) => i.category === "avatar")
  const themes = data.items.filter((i) => i.category === "theme")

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
          <h1 className="text-gradient-gold text-2xl font-bold">🛍️ Dükkan</h1>
          <span className="ml-auto rounded-full bg-[var(--color-neon-gold)]/20 px-4 py-2 text-sm font-bold text-amber-300">
            🪙 {data.coins} jeton
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {msg && (
          <div
            className={cn(
              "mb-6 rounded-2xl border-2 px-4 py-3 text-center text-sm font-semibold",
              msg.ok
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-red-500/40 bg-red-500/10 text-red-300"
            )}
          >
            {msg.text}
          </div>
        )}

        {/* Avatarlar */}
        <section className="mb-10">
          <h2 className="mb-4 text-xl font-bold text-white">😎 Avatarlar</h2>
          <p className="mb-4 text-sm text-[#b79cd6]">
            Şu anki avatarın: <span className="text-2xl">{currentAvatar}</span>
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {avatars.map((item) => {
              const equipped = currentAvatar === item.emoji
              return (
                <div
                  key={item.id}
                  className={cn(
                    "surface-glass flex flex-col items-center rounded-3xl p-5 ring-2",
                    rarityRing[item.rarity ?? "common"]
                  )}
                >
                  <span className="mb-2 text-6xl">{item.emoji}</span>
                  <p className="text-sm font-bold text-white">{item.name}</p>
                  <span className="mb-3 text-xs text-amber-300">🪙 {item.price}</span>
                  {item.owned ? (
                    <button
                      onClick={() => equip(item.emoji)}
                      disabled={equipped || busy === `equip-${item.emoji}`}
                      className={cn(
                        "w-full rounded-full px-3 py-2 text-sm font-bold transition-all",
                        equipped
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-gradient-to-r from-[var(--color-neon-cyan)] to-blue-500 text-white hover:scale-105"
                      )}
                    >
                      {equipped ? "✓ Kuşanılı" : "Kuşan"}
                    </button>
                  ) : (
                    <button
                      onClick={() => buy(item)}
                      disabled={busy === item.id || data.coins < item.price}
                      className={cn(
                        "w-full rounded-full px-3 py-2 text-sm font-bold transition-all",
                        data.coins < item.price
                          ? "bg-white/5 text-white/30"
                          : "bg-gradient-to-r from-[var(--color-neon-gold)] to-amber-400 text-amber-950 hover:scale-105"
                      )}
                    >
                      {data.coins < item.price ? "Yetersiz" : "Satın Al"}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {/* Temalar (kozetik) */}
        <section>
          <h2 className="mb-1 text-xl font-bold text-white">🎨 Temalar</h2>
          <p className="mb-4 text-sm text-[#b79cd6]">Koleksiyon rozetleri — yakında Yuva'da!</p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {themes.map((item) => (
              <div
                key={item.id}
                className={cn(
                  "surface-glass flex items-center gap-3 rounded-3xl p-4 ring-2",
                  rarityRing[item.rarity ?? "common"]
                )}
              >
                <span className="text-4xl">{item.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-white">{item.name}</p>
                  {item.owned ? (
                    <span className="text-xs font-semibold text-emerald-300">✓ Sahipsin</span>
                  ) : (
                    <span className="text-xs text-amber-300">🪙 {item.price}</span>
                  )}
                </div>
                {!item.owned && (
                  <button
                    onClick={() => buy(item)}
                    disabled={busy === item.id || data.coins < item.price}
                    className={cn(
                      "shrink-0 rounded-full px-3 py-1.5 text-xs font-bold",
                      data.coins < item.price
                        ? "bg-white/5 text-white/30"
                        : "bg-gradient-to-r from-[var(--color-neon-gold)] to-amber-400 text-amber-950"
                    )}
                  >
                    Al
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

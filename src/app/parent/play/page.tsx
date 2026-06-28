"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import type { ChildProfile } from "@/types/child"

/**
 * "Kim Oynuyor?" — çocuğun kendini seçtiği tam ekran giriş.
 * Veli zaten giriş yapmış; çocuk avatarına dokunur → aktif olur → /oyun'a gider.
 */
export default function PlayPickerPage() {
  const router = useRouter()
  const [children, setChildren] = useState<ChildProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [picking, setPicking] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/parent/children")
      if (res.ok) setChildren(await res.json())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function pick(childId: string) {
    setPicking(childId)
    try {
      await fetch("/api/parent/active-child", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ childProfileId: childId }),
      })
      router.push("/ogrenci")
    } catch {
      setPicking(null)
    }
  }

  if (loading) {
    return <div className="grid min-h-screen place-items-center text-muted-foreground">Yükleniyor...</div>
  }

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-primary/10 via-background to-accent/10 p-6">
      <div className="w-full max-w-3xl text-center">
        <h1 className="mb-2 text-4xl font-extrabold sm:text-5xl">Kim Oynuyor? 🎮</h1>
        <p className="mb-10 text-lg text-muted-foreground">Avatarına dokun!</p>

        {children.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-border bg-card p-10">
            <div className="mb-3 text-6xl">👶</div>
            <p className="mb-5 text-muted-foreground">Önce bir çocuk profili eklemelisin.</p>
            <Link
              href="/parent"
              className="inline-block rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground"
            >
              ← Veli Paneline Dön
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4">
            {children.map((child) => {
              const isPicking = picking === String(child._id)
              return (
                <button
                  key={String(child._id)}
                  onClick={() => pick(String(child._id))}
                  disabled={!!picking}
                  className="group flex flex-col items-center gap-3 rounded-3xl border-2 border-border bg-card p-6 shadow-md transition-all hover:-translate-y-1 hover:border-primary hover:shadow-2xl disabled:opacity-60"
                >
                  <span className="grid h-24 w-24 place-items-center rounded-full bg-primary/10 text-6xl transition-transform group-hover:scale-110 group-active:scale-95">
                    {isPicking ? "⏳" : child.avatar}
                  </span>
                  <span className="text-lg font-bold">{child.name}</span>
                  <span className="text-xs text-muted-foreground">
                    Seviye {child.level} · ⭐ {child.xp ?? 0}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        <div className="mt-10">
          <Link href="/parent" className="text-sm text-muted-foreground hover:text-foreground">
            ← Veli paneline dön
          </Link>
        </div>
      </div>
    </div>
  )
}

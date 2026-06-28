"use client"

import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useEffect, useState, useCallback } from "react"
import { AddChildDialog } from "@/components/parent/add-child-dialog"
import type { ChildProfile } from "@/types/child"

export default function ParentDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [children, setChildren] = useState<ChildProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login")
    } else if (status === "authenticated" && session?.user?.role !== "PARENT") {
      router.push("/dashboard")
    }
  }, [status, session, router])

  const fetchChildren = useCallback(async () => {
    try {
      const res = await fetch("/api/parent/children")
      if (res.ok) setChildren(await res.json())
    } catch {
      /* sessiz */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role === "PARENT") {
      fetchChildren()
    }
  }, [status, session, fetchChildren])

  if (!mounted || status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 animate-bounce text-6xl">🎒</div>
          <p className="text-xl text-muted-foreground">Yükleniyor...</p>
        </div>
      </div>
    )
  }

  if (!session) return null

  const parentName = session.user.name ?? "Veli"
  const familyXp = children.reduce((sum, c) => sum + (c.xp ?? 0), 0)
  const familyCoins = children.reduce((sum, c) => sum + (c.coins ?? 0), 0)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-card/50 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl">👩</span>
              <div>
                <h1 className="text-lg font-bold">Veli Paneli</h1>
                <p className="text-sm text-muted-foreground">{parentName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push("/parent/play")}
                className="rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground shadow-md transition-transform hover:scale-105"
              >
                🎮 Oyna
              </button>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="rounded-full bg-muted px-4 py-2 transition-colors hover:bg-muted/80"
              >
                Çıkış
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Karşılama */}
        <section className="mb-8">
          <div className="card-hover rounded-3xl bg-gradient-to-br from-primary/20 to-accent/20 p-8 text-center">
            <h2 className="mb-2 text-3xl font-bold">
              Hoş Geldin, {parentName.split(" ")[0]}! 👋
            </h2>
            <p className="text-lg text-muted-foreground">
              Çocuklarının macerasını takip et, ilerlemesini birlikte kutla
            </p>
          </div>
        </section>

        {/* Aile özeti */}
        <section className="mb-8">
          <h3 className="mb-4 text-2xl font-bold">Aile Özeti 📊</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard emoji="👧" value={String(children.length)} label="Çocuk" />
            <StatCard emoji="⭐" value={familyXp.toLocaleString("tr-TR")} label="Aile XP'si" />
            <StatCard emoji="🪙" value={familyCoins.toLocaleString("tr-TR")} label="Aile Jetonu" />
          </div>
        </section>

        {/* Çocuklar */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-2xl font-bold">Çocuklarım 👶</h3>
            <div className="flex items-center gap-3">
              <Link
                href="/yillik-planlar"
                className="rounded-full bg-muted px-5 py-2 font-semibold transition-colors hover:bg-muted/80"
              >
                📅 Yıllık Planlar
              </Link>
              <button
                onClick={() => setDialogOpen(true)}
                className="rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground shadow-md transition-transform hover:scale-105"
              >
                ＋ Çocuk Ekle
              </button>
            </div>
          </div>

          {loading ? (
            <div className="rounded-3xl border-2 border-dashed border-border p-12 text-center text-muted-foreground">
              Yükleniyor...
            </div>
          ) : children.length === 0 ? (
            <button
              onClick={() => setDialogOpen(true)}
              className="w-full rounded-3xl border-2 border-dashed border-border bg-gradient-to-br from-primary/10 to-accent/10 p-12 text-center transition-colors hover:border-primary/50"
            >
              <div className="mb-4 text-6xl">➕</div>
              <h4 className="mb-2 text-xl font-bold">Henüz Çocuk Eklenmedi</h4>
              <p className="mb-4 text-muted-foreground">
                İlk çocuğunu ekle, oyun oynamaya ve XP toplamaya başlasın!
              </p>
              <span className="inline-block rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">
                İlk Çocuğu Ekle
              </span>
            </button>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {children.map((child) => (
                <ChildCard key={String(child._id)} child={child} />
              ))}
            </div>
          )}
        </section>
      </main>

      <AddChildDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreated={(child) => setChildren((prev) => [...prev, child])}
      />
    </div>
  )
}

function StatCard({ emoji, value, label }: { emoji: string; value: string; label: string }) {
  return (
    <div className="card-hover rounded-3xl border-2 border-border/50 bg-card p-6 text-center">
      <div className="mb-2 text-4xl">{emoji}</div>
      <div className="text-3xl font-bold text-primary">{value}</div>
      <div className="text-muted-foreground">{label}</div>
    </div>
  )
}

function ChildCard({ child }: { child: ChildProfile }) {
  const streak = child.streak?.count ?? 0
  return (
    <Link
      href={`/parent/children/${String(child._id)}`}
      className="card-hover group flex flex-col rounded-3xl border-2 border-border/50 bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl"
    >
      {/* Üst: avatar + isim */}
      <div className="flex items-center gap-4">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-4xl">
          {child.avatar}
        </div>
        <div className="min-w-0">
          <div className="truncate text-xl font-bold">{child.name}</div>
          <div className="text-sm text-muted-foreground">{child.grade}. Sınıf</div>
        </div>
        <div className="ml-auto grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-sm font-bold text-white">
          {child.level}
        </div>
      </div>

      {/* Alt: hızlı istatistik */}
      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border/50 pt-4 text-center text-sm">
        <div>
          <div className="font-bold text-amber-500">⭐ {child.xp ?? 0}</div>
          <div className="text-xs text-muted-foreground">XP</div>
        </div>
        <div>
          <div className="font-bold text-yellow-600">🪙 {child.coins ?? 0}</div>
          <div className="text-xs text-muted-foreground">Jeton</div>
        </div>
        <div>
          <div className="font-bold text-orange-500">🔥 {streak}</div>
          <div className="text-xs text-muted-foreground">Gün</div>
        </div>
      </div>

      <div className="mt-4 text-center text-sm font-semibold text-primary opacity-0 transition-opacity group-hover:opacity-100">
        Detayları Gör →
      </div>
    </Link>
  )
}

"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import type { SchoolClass } from "@/types/teacher"
import { ANNUAL_PLANS, getCurrentTheme } from "@/lib/annual-plans"
import { CalendarDays } from "lucide-react"

/**
 * /ogretmen — öğretmen paneli (Faz 4).
 * Sınıflarını listeler, yeni sınıf oluşturur (katılım kodu üretilir).
 * Sınıfa tıklayınca detay (üye + ödev + rapor).
 */

interface ClassesResponse {
  classes: SchoolClass[]
}

export default function TeacherDashboardPage() {
  const router = useRouter()
  const [classes, setClasses] = useState<SchoolClass[]>([])
  const [loaded, setLoaded] = useState(false)
  const [newName, setNewName] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/teacher/classes")
      if (res.status === 401) {
        router.replace("/auth/login")
        return
      }
      if (res.ok) {
        const data = (await res.json()) as ClassesResponse
        setClasses(data.classes ?? [])
      }
    } finally {
      setLoaded(true)
    }
  }, [router])

  useEffect(() => {
    load()
  }, [load])

  async function createClass() {
    if (!newName.trim()) return
    setBusy(true)
    setError("")
    const res = await fetch("/api/teacher/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName }),
    })
    if (res.ok) {
      const cls = await res.json()
      setClasses((prev) => [cls, ...prev])
      setNewName("")
    } else {
      const d = await res.json().catch(() => ({}))
      setError(d.error ?? "Oluşturulamadı")
    }
    setBusy(false)
  }

  if (!loaded) {
    return (
      <div className="grid min-h-screen place-items-center text-muted-foreground">
        Yükleniyor...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4">
          <h1 className="text-2xl font-bold">👩‍🏫 Öğretmen Paneli</h1>
          <Link
            href="/yillik-planlar"
            className="ml-auto rounded-full bg-muted px-4 py-2 text-sm hover:bg-muted/80"
          >
            📅 Yıllık Planlar
          </Link>
          <Link
            href="/dashboard"
            className="rounded-full bg-muted px-4 py-2 text-sm hover:bg-muted/80"
          >
            ← Panele dön
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {/* Bu haftanın konusu (haftalık nav) */}
        <WeeklyBand />

        {/* Yeni sınıf oluştur */}
        <section className="mb-8 rounded-3xl border-2 border-border/50 bg-card p-6">
          <h2 className="mb-3 text-xl font-bold">➕ Yeni Sınıf Oluştur</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Sınıf oluştur, velilere katılım kodunu ver. Veli kodu girince çocuğu
            sınıfına eklenir.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && createClass()}
              placeholder="Sınıf adı (örn: 2-A)"
              className="min-w-[200px] flex-1 rounded-2xl border-2 border-border bg-background px-4 py-3 outline-none focus:border-primary"
            />
            <button
              onClick={createClass}
              disabled={busy || !newName.trim()}
              className="rounded-2xl bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-50"
            >
              {busy ? "..." : "Oluştur"}
            </button>
          </div>
          {error && <p className="mt-3 text-sm font-semibold text-destructive">{error}</p>}
        </section>

        {/* Sınıf listesi */}
        <section>
          <h2 className="mb-4 text-xl font-bold">Sınıflarım 📚</h2>
          {classes.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-border p-10 text-center text-muted-foreground">
              Henüz sınıfın yok. Yukarıdan ilk sınıfını oluştur! 🎓
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {classes.map((c) => (
                <Link
                  key={String(c._id)}
                  href={`/ogretmen/sinif/${c._id}`}
                  className="group rounded-3xl border-2 border-border/50 bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary hover:shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-bold">{c.name}</h3>
                    <span className="text-3xl opacity-50 transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3 text-sm">
                    <span className="rounded-full bg-secondary px-3 py-1">
                      👶 {c.memberChildIds?.length ?? 0} öğrenci
                    </span>
                    <span className="rounded-full bg-amber-500/15 px-3 py-1 font-mono font-bold text-amber-600">
                      🔑 {c.code}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

/** Bu haftanın konusu mini-bandı — statik annual-plans'tan hesaplanır. */
function WeeklyBand() {
  const now = new Date()
  const active = ANNUAL_PLANS
    .map((s) => ({ subject: s, theme: getCurrentTheme(s, now) }))
    .filter((x) => x.theme)

  if (active.length === 0) {
    return (
      <Link
        href="/yillik-planlar"
        className="mb-8 flex items-center gap-3 rounded-3xl border-2 border-border/50 bg-gradient-to-br from-primary/10 to-accent/10 p-4 text-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
      >
        <CalendarDays className="h-5 w-5 shrink-0 text-primary" />
        <span className="font-semibold">🏖️ Tatil dönemi</span>
        <span className="text-muted-foreground">— en yakın konuları yıllık planlarda gör</span>
        <span className="ml-auto font-semibold text-primary">Aç →</span>
      </Link>
    )
  }

  return (
    <Link
      href="/yillik-planlar"
      className="mb-8 block rounded-3xl border-2 border-primary/30 bg-gradient-to-br from-primary/10 to-accent/10 p-4 transition-all hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="mb-2 flex items-center gap-2">
        <CalendarDays className="h-5 w-5 text-primary" />
        <h2 className="text-base font-bold">📅 Bu Haftanın Konusu</h2>
        <span className="ml-auto text-xs text-muted-foreground">
          {now.toLocaleDateString("tr-TR", { day: "numeric", month: "long" })} · detaylar →
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {active.map(({ subject, theme }) => (
          <span key={subject.id} className="rounded-full bg-white/70 px-2.5 py-0.5 text-xs">
            {subject.icon} <strong>{subject.name}:</strong> {theme!.title}
          </span>
        ))}
      </div>
    </Link>
  )
}

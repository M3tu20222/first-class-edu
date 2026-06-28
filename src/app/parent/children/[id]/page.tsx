"use client"

import { use, useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { getGame, subjectLabels } from "@/games/registry"
import type { ChildProfile, ChildStats, GameSession } from "@/types/child"

interface DetailResponse {
  child: ChildProfile
  stats: ChildStats
}

export default function ChildDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [data, setData] = useState<DetailResponse | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [screenLimit, setScreenLimit] = useState<string>("")
  const [screenMsg, setScreenMsg] = useState("")
  const [classCode, setClassCode] = useState("")
  const [classMsg, setClassMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/parent/children/${id}`)
      if (!res.ok) {
        setError("Bulunamadı")
        return
      }
      setData(await res.json())
    } catch {
      setError("Yüklenemedi")
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  // Ekran süresi limitini başlat
  useEffect(() => {
    if (data?.child?.screenTime?.dailyLimitMin !== undefined) {
      setScreenLimit(String(data.child.screenTime!.dailyLimitMin!))
    }
  }, [data?.child?.screenTime?.dailyLimitMin])

  async function saveScreenLimit() {
    const limit = Number(screenLimit) || 0
    setBusy(true)
    setScreenMsg("")
    try {
      const res = await fetch(`/api/parent/children/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ screenTimeLimitMin: limit }),
      })
      if (res.ok) {
        setScreenMsg(limit > 0 ? `Günlük ${limit} dk olarak ayarlandı` : "Limit kaldırıldı")
        setData((prev) =>
          prev
            ? {
                ...prev,
                child: {
                  ...prev.child,
                  screenTime: { ...prev.child.screenTime, dailyLimitMin: limit },
                },
              }
            : prev
        )
      }
    } finally {
      setBusy(false)
    }
  }

  async function joinClass() {
    if (!classCode.trim()) return
    setBusy(true)
    setClassMsg(null)
    const res = await fetch(`/api/parent/children/${id}/join-class`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: classCode }),
    })
    const d = await res.json().catch(() => ({}))
    if (res.ok) {
      setClassMsg({ ok: true, text: "Sınıfa eklendi! 🎉" })
      setClassCode("")
    } else {
      setClassMsg({ ok: false, text: d.error ?? "Eklenemedi" })
    }
    setBusy(false)
  }

  // Aktif çocuğu yapıp /oyun'a gönder
  async function handlePlay() {
    setBusy(true)
    try {
      await fetch("/api/parent/active-child", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ childProfileId: id }),
      })
      router.push("/oyun")
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (!confirm("Bu çocuğu ve tüm oyun geçmişini silmek istediğine emin misin?")) return
    await fetch(`/api/parent/children/${id}`, { method: "DELETE" })
    router.push("/parent")
  }

  if (error) {
    return (
      <div className="grid min-h-screen place-items-center p-8 text-center">
        <div>
          <div className="mb-4 text-6xl">🤔</div>
          <p className="mb-4 text-muted-foreground">{error}</p>
          <Link href="/parent" className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">
            ← Geri
          </Link>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="grid min-h-screen place-items-center text-muted-foreground">Yükleniyor...</div>
    )
  }

  const { child, stats } = data
  const accuracyPct = Math.round(stats.accuracy * 100)

  return (
    <div className="min-h-screen bg-background">
      {/* Üst bar */}
      <header className="sticky top-0 z-10 border-b border-border bg-card/50 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
          <Link href="/parent" className="rounded-full bg-muted px-4 py-2 text-sm hover:bg-muted/80">
            ← Veli Paneli
          </Link>
          <div className="ml-auto flex gap-2">
            <button
              onClick={handlePlay}
              disabled={busy}
              className="rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground shadow-md transition-transform hover:scale-105 disabled:opacity-50"
            >
              {busy ? "..." : "🎮 Oyna"}
            </button>
            <button
              onClick={handleDelete}
              className="rounded-full bg-destructive/10 px-4 py-2 text-sm text-destructive hover:bg-destructive/20"
            >
              Sil
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {/* Profil başlığı */}
        <section className="mb-8 flex flex-col items-center gap-4 rounded-3xl bg-gradient-to-br from-primary/20 to-accent/20 p-8 text-center sm:flex-row sm:text-left">
          <div className="grid h-24 w-24 place-items-center rounded-3xl bg-primary/15 text-6xl">
            {child.avatar}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{child.name}</h1>
            <p className="text-muted-foreground">{child.grade}. Sınıf · Seviye {child.level}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              <Pill emoji="⭐" label="XP" value={child.xp ?? 0} />
              <Pill emoji="🪙" label="Jeton" value={child.coins ?? 0} />
              <Pill emoji="🔥" label="Seri" value={`${child.streak?.count ?? 0} gün`} />
            </div>
          </div>
        </section>

        {/* Toplu istatistik */}
        <section className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">Genel İstatistik 📈</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatTile emoji="🎮" value={stats.totalGames} label="Oynanan Oyun" />
            <StatTile emoji="🎯" value={`%${accuracyPct}`} label="Başarı" />
            <StatTile emoji="🏆" value={stats.bestScore} label="En İyi Skor" />
            <StatTile emoji="✅" value={`${stats.totalCorrect}/${stats.totalQuestions}`} label="Doğru Cevap" />
          </div>
        </section>

        {/* Ekran süresi kontrolü */}
        <section className="mb-8 rounded-3xl border-2 border-border/50 bg-card p-6">
          <h2 className="mb-2 flex items-center gap-2 text-xl font-bold">⏰ Ekran Süresi</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Günlük maksimum oyun süresini dakika cinsinden ayarla. Süre dolunca
            oyunlar kilitlenir. (0 = limitsiz)
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap gap-2">
              {[0, 20, 30, 45, 60].map((m) => (
                <button
                  key={m}
                  onClick={() => setScreenLimit(String(m))}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    screenLimit === String(m)
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted hover:bg-muted/80"
                  }`}
                >
                  {m === 0 ? "Limitsiz" : `${m} dk`}
                </button>
              ))}
            </div>
            <button
              onClick={saveScreenLimit}
              disabled={busy}
              className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {busy ? "..." : "Kaydet"}
            </button>
          </div>
          {screenMsg && (
            <p className="mt-3 text-sm font-semibold text-emerald-600">{screenMsg}</p>
          )}
          {data.child.screenTime?.todaySec !== undefined && (
            <p className="mt-2 text-xs text-muted-foreground">
              Bugün oynanan: ~{Math.round((data.child.screenTime.todaySec ?? 0) / 60)} dk
            </p>
          )}
        </section>

        {/* Sınıfa katıl (öğretmen kodu) */}
        <section className="mb-8 rounded-3xl border-2 border-border/50 bg-card p-6">
          <h2 className="mb-2 flex items-center gap-2 text-xl font-bold">🏫 Öğretmen Sınıfı</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Öğretmenin verdiği katılım koduyla çocuğunu sınıfa bağla. Öğretmen
            ödev atayıp ilerlemeyi takip edebilir.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <input
              value={classCode}
              onChange={(e) => setClassCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && joinClass()}
              placeholder="Örn: AB3CDE"
              maxLength={6}
              className="min-w-[160px] flex-1 rounded-2xl border-2 border-border bg-background px-4 py-3 text-center font-mono text-lg tracking-widest outline-none focus:border-primary"
            />
            <button
              onClick={joinClass}
              disabled={busy || !classCode.trim()}
              className="rounded-2xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {busy ? "..." : "Sınıfa Katıl"}
            </button>
          </div>
          {classMsg && (
            <p
              className={`mt-3 text-sm font-semibold ${
                classMsg.ok ? "text-emerald-600" : "text-destructive"
              }`}
            >
              {classMsg.text}
            </p>
          )}
        </section>

        {/* Ders bazında */}
        {Object.keys(stats.bySubject).length > 0 && (
          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-bold">Derslere Göre 📚</h2>
            <div className="space-y-2">
              {Object.entries(stats.bySubject).map(([subj, s]) => (
                <div
                  key={subj}
                  className="flex items-center justify-between rounded-2xl border-2 border-border/50 bg-card p-4"
                >
                  <span className="font-semibold">{subjectLabels[subj as keyof typeof subjectLabels] ?? subj}</span>
                  <span className="text-sm text-muted-foreground">
                    {s.count} oyun · <span className="font-semibold text-amber-500">{s.xp} XP</span>
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Son oyunlar */}
        <section>
          <h2 className="mb-4 text-2xl font-bold">Son Oyunlar 🕹️</h2>
          {stats.recentSessions.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-border p-8 text-center text-muted-foreground">
              Henüz oyun oynamadı. "Oyna" ile başlasın! 🎮
            </div>
          ) : (
            <div className="space-y-2">
              {stats.recentSessions.map((s) => (
                <SessionRow key={String(s._id)} session={s} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

function Pill({ emoji, label, value }: { emoji: string; label: string; value: number | string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-card/70 px-3 py-1 text-sm font-semibold shadow-sm">
      {emoji} {value} <span className="font-normal text-muted-foreground">{label}</span>
    </span>
  )
}

function StatTile({ emoji, value, label }: { emoji: string; value: string | number; label: string }) {
  return (
    <div className="rounded-3xl border-2 border-border/50 bg-card p-5 text-center">
      <div className="mb-1 text-3xl">{emoji}</div>
      <div className="text-2xl font-bold text-primary">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  )
}

function SessionRow({ session }: { session: GameSession }) {
  const game = getGame(session.gameId)
  const date = new Date(session.playedAt as unknown as string)
  const dateStr = date.toLocaleDateString("tr-TR", { day: "2-digit", month: "short" }) +
    " " + date.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })
  return (
    <div className="flex items-center gap-3 rounded-2xl border-2 border-border/50 bg-card p-4">
      <span className="text-2xl">{game?.icon ?? "🎮"}</span>
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold">{game?.name ?? session.gameId}</div>
        <div className="text-xs text-muted-foreground">{dateStr}</div>
      </div>
      <div className="text-right text-sm">
        <div className="font-bold">{session.score} puan</div>
        <div className="text-xs text-amber-500">+{session.xpEarned} XP · +{session.coinsEarned} 🪙</div>
      </div>
    </div>
  )
}

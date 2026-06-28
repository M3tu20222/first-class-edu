"use client"

import { use, useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { getAllGames, getGame } from "@/games/registry"
import type { ClassReport } from "@/types/teacher"

/**
 * /ogretmen/sinif/[id] — sınıf detayı.
 * Üye raporu (oyun/doğru/ödev tamamlama) + oyun ödevi atama.
 */

export default function ClassDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [report, setReport] = useState<ClassReport | null>(null)
  const [loaded, setLoaded] = useState(false)
  const games = getAllGames()

  // Ödev formu
  const [gameId, setGameId] = useState(games[0]?.id ?? "")
  const [target, setTarget] = useState(3)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState("")

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/teacher/classes/${id}`)
      if (res.status === 401) {
        router.replace("/auth/login")
        return
      }
      if (res.ok) setReport(await res.json())
    } finally {
      setLoaded(true)
    }
  }, [id, router])

  useEffect(() => {
    load()
  }, [load])

  async function createAssignment() {
    setBusy(true)
    setMsg("")
    const g = getGame(gameId)
    const res = await fetch("/api/teacher/assignments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        classId: id,
        gameId,
        title: `${g?.name ?? "Oyun"} ödevi`,
        targetCount: target,
      }),
    })
    if (res.ok) {
      setMsg("Ödev atandı! ✅")
      load()
    } else {
      setMsg("Atanamadı")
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

  if (!report) {
    return (
      <div className="grid min-h-screen place-items-center p-8 text-center">
        <div>
          <div className="mb-4 text-6xl">🤔</div>
          <p className="mb-4 text-muted-foreground">Sınıf bulunamadı.</p>
          <Link href="/ogretmen" className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">
            ← Geri
          </Link>
        </div>
      </div>
    )
  }

  const { class: cls, members, assignments } = report
  const atRiskCount = members.filter((m) => m.atRisk).length

  // Gün farkı sunucuda hesaplandı (daysSinceActive) — burada Date.now() yok (saf render)
  function lastActive(days: number | null) {
    if (days === null) return "—"
    if (days <= 0) return "bugün"
    if (days === 1) return "dün"
    return `${days} gün önce`
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4">
          <Link href="/ogretmen" className="rounded-full bg-muted px-4 py-2 text-sm hover:bg-muted/80">
            ← Sınıflar
          </Link>
          <h1 className="text-2xl font-bold">{cls.name}</h1>
          <span className="ml-auto rounded-full bg-amber-500/15 px-4 py-2 font-mono text-sm font-bold text-amber-600">
            🔑 Katılım Kodu: {cls.code}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {/* Ödev ata */}
        <section className="mb-8 rounded-3xl border-2 border-border/50 bg-card p-6">
          <h2 className="mb-3 text-xl font-bold">📋 Oyun Ödevi Ata</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={gameId}
              onChange={(e) => setGameId(e.target.value)}
              className="rounded-2xl border-2 border-border bg-background px-3 py-3 outline-none focus:border-primary"
            >
              {games.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.icon} {g.name}
                </option>
              ))}
            </select>
            <select
              value={target}
              onChange={(e) => setTarget(Number(e.target.value))}
              className="rounded-2xl border-2 border-border bg-background px-3 py-3 outline-none focus:border-primary"
            >
              <option value={1}>1 kez oyna</option>
              <option value={3}>3 kez oyna</option>
              <option value={5}>5 kez oyna</option>
              <option value={10}>10 kez oyna</option>
            </select>
            <button
              onClick={createAssignment}
              disabled={busy || members.length === 0}
              className="rounded-2xl bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-50"
            >
              {busy ? "..." : "Ata"}
            </button>
          </div>
          {msg && <p className="mt-3 text-sm font-semibold text-emerald-600">{msg}</p>}
          {members.length === 0 && (
            <p className="mt-3 text-sm text-muted-foreground">
              Önce velilerin katılım koduyla ({cls.code}) öğrenci eklemesi gerek.
            </p>
          )}
        </section>

        {/* Ödevler özeti */}
        {assignments.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-3 text-xl font-bold">Atanan Ödevler</h2>
            <div className="flex flex-wrap gap-3">
              {assignments.map((a) => {
                const g = getGame(a.gameId)
                return (
                  <div key={String(a._id)} className="rounded-2xl border-2 border-border/50 bg-card p-4">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{g?.icon ?? "🎮"}</span>
                      <span className="font-semibold">{g?.name ?? a.gameId}</span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Hedef: {a.targetCount} kez ·{" "}
                      <span className="font-semibold text-emerald-600">
                        {a.completedCount}/{members.length} tamamladı
                      </span>
                    </p>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Üye raporu */}
        <section>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-bold">Öğrenciler ({members.length})</h2>
            {atRiskCount > 0 && (
              <span className="rounded-full bg-red-500/15 px-3 py-1 text-sm font-bold text-red-600">
                ⚠️ {atRiskCount} öğrenci geride
              </span>
            )}
          </div>
          {members.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-border p-8 text-center text-muted-foreground">
              Henüz öğrenci yok. Katılım kodunu ({cls.code}) velilerle paylaş.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-3xl border-2 border-border/50">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="p-3 font-semibold">Öğrenci</th>
                    <th className="p-3 text-center font-semibold">Seviye</th>
                    <th className="p-3 text-center font-semibold">Seri</th>
                    <th className="p-3 text-center font-semibold">Oyun</th>
                    <th className="p-3 text-center font-semibold">Doğruluk</th>
                    <th className="p-3 text-center font-semibold">Son</th>
                    {assignments.map((a) => (
                      <th key={String(a._id)} className="p-3 text-center font-semibold">
                        {getGame(a.gameId)?.icon}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {members.map((m) => (
                    <tr
                      key={m.childId}
                      className={`border-t border-border/40 ${
                        m.atRisk ? "bg-red-500/5" : ""
                      }`}
                    >
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{m.avatar}</span>
                          <div>
                            <div className="font-medium">{m.name}</div>
                            {m.atRisk && m.riskReason && (
                              <div className="text-xs font-semibold text-red-600">
                                ⚠️ {m.riskReason}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-center font-semibold">{m.level}</td>
                      <td className="p-3 text-center">{m.streak > 0 ? `🔥${m.streak}` : "—"}</td>
                      <td className="p-3 text-center">{m.totalGames}</td>
                      <td className="p-3 text-center">
                        {m.totalQuestions > 0 ? (
                          <span
                            className={`font-semibold ${
                              m.accuracy >= 0.7
                                ? "text-emerald-600"
                                : m.accuracy >= 0.5
                                ? "text-amber-600"
                                : "text-red-600"
                            }`}
                          >
                            %{Math.round(m.accuracy * 100)}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="p-3 text-center text-xs text-muted-foreground">
                        {lastActive(m.daysSinceActive)}
                      </td>
                      {assignments.map((a) => {
                        const prog = m.assignmentProgress[String(a._id)] ?? 0
                        const done = prog >= a.targetCount
                        return (
                          <td key={String(a._id)} className="p-3 text-center">
                            <span
                              className={`inline-block rounded-full px-2 py-0.5 text-xs font-bold ${
                                done
                                  ? "bg-emerald-500/15 text-emerald-600"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {done ? "✓" : `${prog}/${a.targetCount}`}
                            </span>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

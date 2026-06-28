"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import Link from "next/link"
import { getAllGames } from "@/games/registry"
import { BADGES } from "@/lib/badges"

/**
 * /admin — Yönetici paneli (ADMIN). proxy.ts ile korunur, API'ler requireRole.
 * Bölümler: platform istatistikleri · içerik bakışı · legacy kısayollar ·
 * kullanıcı yönetimi (rol değiştir / sil).
 */

interface AdminStats {
  users: { total: number; byRole: Record<string, number> }
  childProfiles: number
  gameSessions: number
  schoolClasses: number
  assignments: number
}

interface AdminUser {
  id: string
  name: string
  email: string
  role: string
  createdAt: string | null
}

const ROLES = ["PARENT", "TEACHER", "STUDENT", "ADMIN"]
const ROLE_TR: Record<string, string> = {
  PARENT: "Veli",
  TEACHER: "Öğretmen",
  STUDENT: "Öğrenci",
  ADMIN: "Yönetici",
}

function fmtDate(iso: string | null): string {
  if (!iso) return "—"
  return new Date(iso).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export default function AdminPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const myId = session?.user?.id

  const [stats, setStats] = useState<AdminStats | null>(null)
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loaded, setLoaded] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    try {
      const [s, u] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/admin/users"),
      ])
      if (s.status === 401 || u.status === 401) {
        router.replace("/auth/login")
        return
      }
      if (s.ok) setStats(await s.json())
      if (u.ok) setUsers((await u.json()).users ?? [])
    } finally {
      setLoaded(true)
    }
  }, [router])

  useEffect(() => {
    load()
  }, [load])

  async function changeRole(id: string, role: string) {
    setBusyId(id)
    setError("")
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    })
    if (res.ok) {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)))
    } else {
      const d = await res.json().catch(() => ({}))
      setError(d.error ?? "Rol güncellenemedi")
    }
    setBusyId(null)
  }

  async function removeUser(id: string, name: string) {
    if (!confirm(`"${name}" kullanıcısını silmek istediğine emin misin? Bu geri alınamaz.`)) {
      return
    }
    setBusyId(id)
    setError("")
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" })
    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u.id !== id))
      load() // sayımları tazele
    } else {
      const d = await res.json().catch(() => ({}))
      setError(d.error ?? "Silinemedi")
    }
    setBusyId(null)
  }

  if (!loaded) {
    return (
      <div className="grid min-h-screen place-items-center text-muted-foreground">
        Yükleniyor...
      </div>
    )
  }

  const gameCount = getAllGames().length
  const byRole = stats?.users.byRole ?? {}

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4">
          <h1 className="text-2xl font-bold">🛡️ Yönetici Paneli</h1>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="ml-auto rounded-full bg-muted px-4 py-2 text-sm hover:bg-muted/80"
          >
            Çıkış
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-8">
        {error && (
          <div className="rounded-2xl bg-destructive/10 p-4 text-center font-semibold text-destructive">
            {error}
          </div>
        )}

        {/* 1) Platform istatistikleri */}
        <section>
          <h2 className="mb-4 text-xl font-bold">📊 Platform İstatistikleri</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            <StatCard icon="👤" label="Kullanıcı" value={stats?.users.total ?? 0} />
            <StatCard icon="🧒" label="Çocuk Profili" value={stats?.childProfiles ?? 0} />
            <StatCard icon="🎮" label="Oyun Oturumu" value={stats?.gameSessions ?? 0} />
            <StatCard icon="🏫" label="Sınıf" value={stats?.schoolClasses ?? 0} />
            <StatCard icon="📋" label="Ödev" value={stats?.assignments ?? 0} />
          </div>
          {/* Rol kırılımı */}
          <div className="mt-4 flex flex-wrap gap-2">
            {ROLES.map((r) => (
              <span
                key={r}
                className="rounded-full bg-secondary px-3 py-1 text-sm"
              >
                {ROLE_TR[r]}: <strong>{byRole[r] ?? 0}</strong>
              </span>
            ))}
          </div>
        </section>

        {/* 2) İçerik bakışı */}
        <section>
          <h2 className="mb-4 text-xl font-bold">🎯 İçerik Bakışı</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatCard icon="🕹️" label="Kayıtlı Oyun" value={gameCount} />
            <StatCard icon="🏆" label="Rozet Türü" value={BADGES.length} />
            <StatCard icon="📋" label="Atanan Ödev" value={stats?.assignments ?? 0} />
            <StatCard icon="🏫" label="Aktif Sınıf" value={stats?.schoolClasses ?? 0} />
          </div>
        </section>

        {/* 3) Legacy kısayollar */}
        <section>
          <h2 className="mb-4 text-xl font-bold">🗂️ Okul Yönetimi (Seed Veri)</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <LinkCard href="/ogrenciler" icon="👨‍🎓" label="Öğrenciler" />
            <LinkCard href="/ogretmenler" icon="👨‍🏫" label="Öğretmenler" />
            <LinkCard href="/dersler" icon="📚" label="Dersler" />
            <LinkCard href="/siniflar" icon="🏫" label="Sınıflar" />
          </div>
        </section>

        {/* 4) Kullanıcı yönetimi */}
        <section>
          <h2 className="mb-4 text-xl font-bold">👥 Kullanıcı Yönetimi ({users.length})</h2>
          <div className="overflow-x-auto rounded-3xl border-2 border-border/50">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="p-3 font-semibold">Kullanıcı</th>
                  <th className="p-3 font-semibold">Rol</th>
                  <th className="p-3 font-semibold">Kayıt</th>
                  <th className="p-3 text-center font-semibold">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = u.id === myId
                  return (
                    <tr key={u.id} className="border-t border-border/40">
                      <td className="p-3">
                        <div className="font-medium">
                          {u.name}{" "}
                          {isSelf && (
                            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary">
                              sen
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">{u.email}</div>
                      </td>
                      <td className="p-3">
                        <select
                          value={u.role}
                          disabled={isSelf || busyId === u.id}
                          onChange={(e) => changeRole(u.id, e.target.value)}
                          className="rounded-xl border-2 border-border bg-background px-2 py-1.5 text-sm outline-none focus:border-primary disabled:opacity-50"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {ROLE_TR[r]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3 text-muted-foreground">{fmtDate(u.createdAt)}</td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => removeUser(u.id, u.name)}
                          disabled={isSelf || busyId === u.id}
                          className="rounded-xl bg-destructive/10 px-3 py-1.5 text-sm font-semibold text-destructive hover:bg-destructive/20 disabled:opacity-30"
                          title={isSelf ? "Kendi hesabını silemezsin" : "Sil"}
                        >
                          Sil
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}

function StatCard({ icon, label, value }: { icon: string; label: string; value: number }) {
  return (
    <div className="rounded-3xl border-2 border-border/50 bg-card p-5">
      <div className="text-3xl">{icon}</div>
      <div className="mt-2 text-3xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  )
}

function LinkCard({ href, icon, label }: { href: string; icon: string; label: string }) {
  return (
    <Link
      href={href}
      className="group rounded-3xl border-2 border-border/50 bg-card p-5 transition-all hover:-translate-y-1 hover:border-primary hover:shadow-lg"
    >
      <div className="text-3xl">{icon}</div>
      <div className="mt-2 font-semibold">{label}</div>
      <div className="text-xs text-muted-foreground">Görüntüle →</div>
    </Link>
  )
}

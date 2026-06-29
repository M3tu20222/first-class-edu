"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  ANNUAL_PLANS,
  getThemeStatus,
  getCurrentTheme,
  getNearestTheme,
  type SubjectPlan,
  type PlanTheme,
  type ThemeStatus,
} from "@/lib/annual-plans"
import { getAllGames, getGamesBySubject } from "@/games/registry"
import {
  BookOpen, Clock, ChevronDown, ArrowLeft, CalendarDays, Sparkles, Gamepad2, Save, X, Pencil,
} from "lucide-react"

const subjectColorClasses: Record<string, string> = {
  blue: "from-blue-100 to-blue-50 border-blue-200 text-blue-700",
  green: "from-green-100 to-green-50 border-green-200 text-green-700",
  purple: "from-purple-100 to-purple-50 border-purple-200 text-purple-700",
  orange: "from-orange-100 to-orange-50 border-orange-200 text-orange-700",
  pink: "from-pink-100 to-pink-50 border-pink-200 text-pink-700",
  red: "from-red-100 to-red-50 border-red-200 text-red-700",
  indigo: "from-indigo-100 to-indigo-50 border-indigo-200 text-indigo-700",
  cyan: "from-cyan-100 to-cyan-50 border-cyan-200 text-cyan-700",
  yellow: "from-yellow-100 to-yellow-50 border-yellow-200 text-yellow-700",
  teal: "from-teal-100 to-teal-50 border-teal-200 text-teal-700",
}

const statusBadge: Record<ThemeStatus, { label: string; variant: "success" | "default" | "outline" }> = {
  done: { label: "✓ Tamamlandı", variant: "success" },
  active: { label: "🔵 Şu an işleniyor", variant: "default" },
  upcoming: { label: "⏳ Yaklaşıyor", variant: "outline" },
}

function orderLabel(order: number | string): string {
  if (typeof order === "string") return order
  return `${order}. Tema`
}

// ── Haftalık nav bandı: bugünün konusu ──
function WeeklyNav({ subjects, now }: { subjects: SubjectPlan[]; now: Date }) {
  // Aktif temalı dersler; yoksa (tatil) her dersin "en yakın" teması
  const active = subjects
    .map((s) => ({ subject: s, theme: getCurrentTheme(s, now) }))
    .filter((x) => x.theme)
  const isHoliday = active.length === 0

  return (
    <Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/10 to-accent/10">
      <CardContent className="p-5">
        <div className="mb-3 flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-bold">
            {isHoliday ? "🏖️ Tatil Dönemi" : "📅 Bu Haftanın Konusu"}
          </h2>
          <span className="ml-auto text-sm text-muted-foreground">
            {now.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}
          </span>
        </div>
        {isHoliday ? (
          <p className="text-sm text-muted-foreground">
            Şu an aktif ders yok. Aşağıda her dersin en yakın konusunu görebilirsin.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {active.map(({ subject, theme }) => (
              <span
                key={subject.id}
                className="rounded-full bg-white/70 px-3 py-1 text-sm"
                title={`${theme!.startDate} — ${theme!.endDate}`}
              >
                {subject.icon} <strong>{subject.name}:</strong> {theme!.title}
              </span>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ── Oyun önerisi: aktif temanın dersinin oyunları ──
function GameSuggestions({ subject }: { subject: SubjectPlan }) {
  const games = getGamesBySubject(subject.subject)
  if (games.length === 0) {
    return (
      <div className="rounded-2xl bg-muted/40 p-4 text-sm text-muted-foreground">
        🎮 Bu ders için henüz oyun yok — <span className="font-medium">yakında eklenecek</span>.
      </div>
    )
  }
  return (
    <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 p-4">
      <div className="mb-3 flex items-center gap-2">
        <Gamepad2 className="h-4 w-4 text-emerald-600" />
        <h4 className="text-sm font-bold text-emerald-800">
          Bu temayı pekiştir ({games.length} oyun)
        </h4>
        <Link
          href="/games"
          className="ml-auto text-xs font-semibold text-emerald-700 hover:underline"
        >
          Tümünü gör →
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {games.slice(0, 6).map((g) => (
          <Link
            key={g.id}
            href={`/games/${g.id}`}
            className="flex items-center gap-2 rounded-xl bg-white/70 p-2 text-sm transition-colors hover:bg-white"
          >
            <span className="text-xl">{g.icon}</span>
            <span className="truncate font-medium">{g.name}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

// ── Tek tema satırı (görüntüleme) ──
function ThemeRow({ theme, now }: { theme: PlanTheme; now: Date }) {
  const status = getThemeStatus(theme, now)
  return (
    <li className="flex flex-col gap-2 rounded-2xl bg-background/60 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3 sm:min-w-0 sm:flex-1">
        <span className="mt-0.5 flex h-7 shrink-0 items-center rounded-full bg-primary/10 px-3 text-xs font-bold text-primary">
          {orderLabel(theme.order)}
        </span>
        <div className="min-w-0">
          <p className="font-semibold leading-tight">{theme.title}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5" />
            {theme.startDate} — {theme.endDate}
          </p>
          {theme.note && (
            <p className="mt-1.5 flex items-start gap-1 text-xs text-muted-foreground">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span>{theme.note}</span>
            </p>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 pl-10 sm:pl-0">
        <Badge variant="secondary" className="font-mono">{theme.hours}</Badge>
        <Badge variant={statusBadge[status].variant} size="sm" className="whitespace-nowrap">
          {statusBadge[status].label}
        </Badge>
      </div>
    </li>
  )
}

// ── Edit modu: tek tema satırı (inline input) ──
function EditableThemeRow({
  theme, onChange, onRemove,
}: {
  theme: PlanTheme
  onChange: (next: PlanTheme) => void
  onRemove: () => void
}) {
  const inputCls =
    "rounded-lg border border-border bg-background px-2 py-1 text-sm outline-none focus:border-primary"
  return (
    <li className="space-y-2 rounded-2xl bg-background/60 p-3">
      <div className="flex gap-2">
        <input
          value={String(theme.order)}
          onChange={(e) => onChange({ ...theme, order: e.target.value })}
          className={`${inputCls} w-16`}
          aria-label="Sıra"
        />
        <input
          value={theme.title}
          onChange={(e) => onChange({ ...theme, title: e.target.value })}
          className={`${inputCls} flex-1 min-w-0`}
          aria-label="Tema adı"
        />
        <button
          onClick={onRemove}
          className="shrink-0 rounded-lg bg-destructive/10 px-2 text-destructive hover:bg-destructive/20"
          title="Tema sil"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <input
          value={theme.startDate}
          onChange={(e) => onChange({ ...theme, startDate: e.target.value })}
          className={inputCls}
          placeholder="Başlangıç (8 Eylül 2025)"
          aria-label="Başlangıç"
        />
        <input
          value={theme.endDate}
          onChange={(e) => onChange({ ...theme, endDate: e.target.value })}
          className={inputCls}
          placeholder="Bitiş (10 Ekim 2025)"
          aria-label="Bitiş"
        />
        <input
          value={theme.hours}
          onChange={(e) => onChange({ ...theme, hours: e.target.value })}
          className={inputCls}
          placeholder="Saat (25)"
          aria-label="Ders saati"
        />
        <input
          value={theme.note ?? ""}
          onChange={(e) => onChange({ ...theme, note: e.target.value || undefined })}
          className={inputCls}
          placeholder="Not (opsiyonel)"
          aria-label="Not"
        />
      </div>
    </li>
  )
}

// ── Tek ders akordeonu ──
function SubjectAccordion({
  subject, now, editMode, onUpdate,
}: {
  subject: SubjectPlan
  now: Date
  editMode: boolean
  onUpdate?: (next: SubjectPlan) => void
}) {
  const [open, setOpen] = useState(false)
  const colorClass = subjectColorClasses[subject.color] ?? subjectColorClasses.purple

  if (editMode) {
    // Edit modu: her zaman açık, düzenlenebilir
    return (
      <EditableSubjectCard subject={subject} colorClass={colorClass} onUpdate={onUpdate} />
    )
  }

  const current = getCurrentTheme(subject, now)
  const nearest = current ?? getNearestTheme(subject, now)
  const shown = current ? `${current.title}` : nearest ? ` yakın: ${nearest.title}` : ""

  return (
    <Card className={`overflow-hidden border-2 bg-gradient-to-br ${colorClass}`}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-4 p-5 text-left transition-colors hover:bg-white/30"
        aria-expanded={open}
      >
        <span className="text-4xl">{subject.icon}</span>
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-bold leading-tight">{subject.name}</h3>
          <p className="text-sm opacity-80">
            {subject.themes.length} tema · haftada {subject.weeklyHours} ders saati
            {shown && <span className="font-semibold"> ·{shown}</span>}
          </p>
        </div>
        <ChevronDown
          className={`h-6 w-6 shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <CardContent className="space-y-3 p-4 pt-0">
          {/* Oyun önerisi (aktif temanın dersine göre) */}
          <GameSuggestions subject={subject} />
          <ul className="space-y-2">
            {subject.themes.map((theme, idx) => (
              <ThemeRow key={`${subject.id}-${idx}`} theme={theme} now={now} />
            ))}
          </ul>
        </CardContent>
      )}
    </Card>
  )
}

// ── Edit modu: tüm ders kartı (immutable güncelleme) ──
function EditableSubjectCard({
  subject, colorClass, onUpdate,
}: {
  subject: SubjectPlan
  colorClass: string
  onUpdate?: (next: SubjectPlan) => void
}) {
  // Tüm değişiklikler yeni nesne üretir (props mutasyonu yok → lint/lint-geçer)
  const patchSubject = (patch: Partial<SubjectPlan>) => {
    onUpdate?.({ ...subject, ...patch })
  }
  const updateTheme = (idx: number, next: PlanTheme) => {
    const themes = subject.themes.map((t, i) => (i === idx ? next : t))
    patchSubject({ themes })
  }
  const removeTheme = (idx: number) => {
    patchSubject({ themes: subject.themes.filter((_, i) => i !== idx) })
  }
  const addTheme = () => {
    patchSubject({
      themes: [
        ...subject.themes,
        {
          order: subject.themes.length + 1,
          title: "Yeni Tema",
          startDate: "8 Eylül 2025",
          endDate: "12 Eylül 2025",
          hours: "10",
        },
      ],
    })
  }

  return (
    <Card className={`border-2 bg-gradient-to-br ${colorClass}`}>
      <CardContent className="space-y-3 p-5">
        <div className="flex items-center gap-3">
          <span className="text-4xl">{subject.icon}</span>
          <input
            value={subject.name}
            onChange={(e) => patchSubject({ name: e.target.value })}
            className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-lg font-bold outline-none focus:border-primary"
            aria-label="Ders adı"
          />
        </div>
        <ul className="space-y-2">
          {subject.themes.map((theme, idx) => (
            <EditableThemeRow
              key={idx}
              theme={theme}
              onChange={(next) => updateTheme(idx, next)}
              onRemove={() => removeTheme(idx)}
            />
          ))}
        </ul>
        <button
          onClick={addTheme}
          className="w-full rounded-xl border-2 border-dashed border-border/60 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary"
        >
          ＋ Bu derse tema ekle
        </button>
      </CardContent>
    </Card>
  )
}

export default function YillikPlanlarPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  // Admin edit modu tüm subjects dizisini ister (PUT için)
  const [subjects, setSubjects] = useState<SubjectPlan[]>([])
  const [meta, setMeta] = useState<{ version: number; updatedAt: string | null } | null>(null)
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  // Görüntüleme modu (öğretmen/veli/öğrenci): ders bazında lazy fetch.
  // Ders listesi statik ANNUAL_PLANS'tan (hafif), seçili dersin DETAYI API'den.
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(() => {
    const now0 = new Date()
    // Bu haftanın konusu olan ilk ders; yoksa en yakın, yoksa ilk ders
    const withActive = ANNUAL_PLANS.find((s) => getCurrentTheme(s, now0) || getNearestTheme(s, now0))
    return withActive?.id ?? ANNUAL_PLANS[0]?.id ?? ""
  })
  const [activeSubject, setActiveSubject] = useState<SubjectPlan | null>(null)
  const [loadingSubject, setLoadingSubject] = useState(false)

  const isAdmin = session?.user?.role === "ADMIN"

  // Admin: tüm planı yükle (edit modu için). Öğretmen/veli/öğrenci: full GET ÇEKMEZ.
  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/annual-plans")
      if (res.status === 401) {
        router.replace("/auth/login")
        return
      }
      if (res.ok) {
        const data = await res.json()
        setSubjects(data.subjects ?? [])
        if (data.meta) {
          setMeta({
            version: data.meta.version ?? 0,
            updatedAt: data.meta.updatedAt ? new Date(data.meta.updatedAt).toISOString() : null,
          })
        }
      }
    } catch {
      setError("Planlar yüklenemedi")
    } finally {
      setLoading(false)
    }
  }, [router])

  // Görüntüleme modu: tek ders lazy fetch (cache'li endpoint)
  const loadSubject = useCallback(async (subjectId: string) => {
    if (!subjectId) return
    setLoadingSubject(true)
    setError("")
    try {
      const res = await fetch(`/api/annual-plans/${subjectId}`)
      if (res.status === 401) {
        router.replace("/auth/login")
        return
      }
      if (res.ok) {
        const data = await res.json()
        setActiveSubject(data.subject ?? null)
        if (data.meta) {
          setMeta({
            version: data.meta.version ?? 0,
            updatedAt: data.meta.updatedAt
              ? new Date(data.meta.updatedAt).toISOString()
              : null,
          })
        }
      } else {
        setActiveSubject(null)
      }
    } catch {
      // DB erişilemezse statik fallback (endpoint kendi içinde de yapıyor ama
      // ağ hatası için burada da düşürelim)
      const fallback = ANNUAL_PLANS.find((s) => s.id === subjectId) ?? null
      setActiveSubject(fallback)
    } finally {
      setLoadingSubject(false)
    }
  }, [router])

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login")
  }, [status, router])

  useEffect(() => {
    if (status !== "authenticated") return
    let cancelled = false
    async function run() {
      if (isAdmin) {
        // Admin tüm planı yükler (edit modu için)
        try {
          const res = await fetch("/api/annual-plans")
          if (cancelled) return
          if (res.status === 401) {
            router.replace("/auth/login")
            return
          }
          if (res.ok) {
            const data = await res.json()
            if (cancelled) return
            setSubjects(data.subjects ?? [])
            if (data.meta) {
              setMeta({
                version: data.meta.version ?? 0,
                updatedAt: data.meta.updatedAt
                  ? new Date(data.meta.updatedAt).toISOString()
                  : null,
              })
            }
          }
        } catch {
          if (!cancelled) setError("Planlar yüklenemedi")
        } finally {
          if (!cancelled) setLoading(false)
        }
      } else {
        // Öğretmen/veli/öğrenci: ders listesi statikten, ilk seçili ders lazy.
        // Sonraki ders değişimleri selectSubject() içinde yüklenir.
        setLoading(false)
        await loadSubject(selectedSubjectId)
      }
    }
    void run()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, isAdmin])

  // Ders seçilince yeni dersin detayını çek
  function selectSubject(subjectId: string) {
    if (subjectId === selectedSubjectId) return
    setSelectedSubjectId(subjectId)
    setActiveSubject(null) // yükleme öncesi temizle (loading state)
    void loadSubject(subjectId)
  }

  // Edit modundan çıkınca değişiklikleri at, DB'den reload et
  function cancelEdit() {
    setEditMode(false)
    setError("")
    load()
  }

  // Kaydet: tüm subjects dizisini PUT'la (idempotent — son yazılan kazanır)
  async function save() {
    setSaving(true)
    setError("")
    try {
      // Derin kopya: state mutation'ı DB'ye taşımayalım
      const payload = JSON.parse(JSON.stringify(subjects))
      const res = await fetch("/api/annual-plans", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjects: payload }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        setError(d.error ?? "Kaydetme başarısız")
        return
      }
      const data = await res.json()
      if (data.meta) {
        setMeta({
          version: data.meta.version ?? 0,
          updatedAt: data.meta.updatedAt ? new Date(data.meta.updatedAt).toISOString() : null,
        })
      }
      setEditMode(false)
    } catch {
      setError("Kaydetme başarısız — ağ hatası")
    } finally {
      setSaving(false)
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 animate-bounce text-6xl">📅</div>
          <p className="text-xl text-muted-foreground">Yıllık planlar yükleniyor...</p>
        </div>
      </div>
    )
  }

  if (status !== "authenticated") return null

  const now = new Date()
  // Görüntüleme modunda subjects boş olabilir (admin değilse) → statikten hesapla
  const displaySubjects = subjects.length > 0 ? subjects : ANNUAL_PLANS
  const totalHours = displaySubjects.reduce((sum, s) => sum + s.weeklyHours, 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Header */}
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Panele dön
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">📅 Yıllık Planlar</h1>
              <p className="mt-2 text-base text-muted-foreground sm:text-lg">
                2. Sınıf 2025-2026 eğitim-öğretim yılı tema dağılımı. Bu haftanın konusunu ve
                pekiştirici oyunları görebilirsin.
              </p>
            </div>
            {isAdmin && !editMode && (
              <button
                onClick={() => setEditMode(true)}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground shadow-md transition-transform hover:scale-105"
              >
                <Pencil className="h-4 w-4" />
                Düzenle
              </button>
            )}
            {isAdmin && editMode && (
              <div className="flex gap-2">
                <button
                  onClick={cancelEdit}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-full bg-muted px-5 py-2.5 font-semibold transition-colors hover:bg-muted/80 disabled:opacity-50"
                >
                  İptal
                </button>
                <button
                  onClick={save}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 font-semibold text-white shadow-md transition-transform hover:scale-105 disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Kaydediliyor..." : "Kaydet"}
                </button>
              </div>
            )}
          </div>
          {editMode && (
            <div className="mt-3 rounded-2xl bg-amber-100 p-3 text-sm text-amber-800">
              ✏️ <strong>Edit modu.</strong> Tema adlarını, tarihleri ve saatleri düzenle.
              &laquo;Kaydet&raquo; tüm değişiklikleri uygular, &laquo;İptal&raquo; atar. Bu modda haftalık nav kapalıdır.
            </div>
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-2xl bg-destructive/10 p-4 text-center font-semibold text-destructive">
            {error}
          </div>
        )}

        {/* Haftalık nav (edit modunda değilse) — statik veriyle çalışır */}
        {!editMode && <div className="mb-6"><WeeklyNav subjects={displaySubjects} now={now} /></div>}

        {/* Özet kartları */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Card hover className="bg-white">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{displaySubjects.length}</p>
                <p className="text-xs text-muted-foreground">Ders</p>
              </div>
            </CardContent>
          </Card>
          <Card hover className="bg-white">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-600">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{totalHours}</p>
                <p className="text-xs text-muted-foreground">Haftalık ders saati</p>
              </div>
            </CardContent>
          </Card>
          <Card hover className="col-span-2 bg-white sm:col-span-1">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-100 text-pink-600">
                <Gamepad2 className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{getAllGames().length}</p>
                <p className="text-xs text-muted-foreground">Toplam oyun</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Durum açıklaması (görüntüleme modunda) */}
        {!editMode && (
          <div className="mb-6 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-muted-foreground">Durum:</span>
            <Badge variant="success" size="sm">✓ Tamamlandı</Badge>
            <Badge variant="default" size="sm">🔵 Şu an işleniyor</Badge>
            <Badge variant="outline" size="sm">⏳ Yaklaşıyor</Badge>
          </div>
        )}

        {/* Ders akordeonları / edit kartları */}
        {editMode ? (
          // ADMIN EDIT MODU: tüm dersler bir arada (PUT için tüm veri gerekli)
          <div className="space-y-4">
            {subjects.map((subject) => (
              <SubjectAccordion
                key={subject.id}
                subject={subject}
                now={now}
                editMode={editMode}
              />
            ))}
          </div>
        ) : (
          // GÖRÜNTÜLEME MODU (öğretmen/veli/öğrenci/admin-okuma):
          // Ders seçici + seçili dersin lazy-load detayı
          <div className="space-y-4">
            {/* Ders seçici — statik ANNUAL_PLANS'tan (hafif, DB'ye gitmez) */}
            <div className="flex flex-wrap gap-2">
              {ANNUAL_PLANS.map((s) => {
                const selected = s.id === selectedSubjectId
                const colorClass = subjectColorClasses[s.color] ?? subjectColorClasses.blue
                return (
                  <button
                    key={s.id}
                    onClick={() => selectSubject(s.id)}
                    className={`flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-semibold transition-all hover:-translate-y-0.5 ${
                      selected
                        ? `${colorClass} shadow-md`
                        : "border-border bg-white text-muted-foreground hover:border-primary/40"
                    }`}
                    aria-pressed={selected}
                  >
                    <span className="text-lg">{s.icon}</span>
                    <span>{s.name}</span>
                    <span className="text-xs opacity-60">· {s.themes.length}</span>
                  </button>
                )
              })}
            </div>

            {/* Seçili dersin detayı — /api/annual-plans/[subjectId]'den lazy */}
            {loadingSubject ? (
              <div className="rounded-2xl bg-white/70 p-8 text-center">
                <div className="mb-3 animate-bounce text-4xl">
                  {ANNUAL_PLANS.find((s) => s.id === selectedSubjectId)?.icon ?? "📚"}
                </div>
                <p className="text-sm text-muted-foreground">Ders planı yükleniyor...</p>
              </div>
            ) : activeSubject ? (
              <SubjectAccordion
                subject={activeSubject}
                now={now}
                editMode={false}
              />
            ) : (
              <div className="rounded-2xl bg-destructive/10 p-4 text-center text-sm text-destructive">
                Bu dersin planı yüklenemedi.
              </div>
            )}
          </div>
        )}

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Kaynak: MEB 2. Sınıf öğretim programları · 2025-2026 yıllık planlar
          {meta?.updatedAt && (
            <> · son güncelleme: {new Date(meta.updatedAt).toLocaleDateString("tr-TR")}</>
          )}
          {meta && <> (v{meta.version})</>}
        </p>
      </div>
    </div>
  )
}

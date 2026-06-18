"use client"

import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useEffect, useState } from "react"

export default function ParentDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login")
    } else if (status === "authenticated" && session?.user?.role !== "PARENT") {
      router.push("/dashboard")
    }
  }, [status, session, router])

  if (!mounted || status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🎒</div>
          <p className="text-xl text-muted-foreground">Yükleniyor...</p>
        </div>
      </div>
    )
  }

  if (!session) return null

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <span className="text-3xl">👩</span>
              <div>
                <h1 className="font-bold text-lg">Veli Paneli</h1>
                <p className="text-sm text-muted-foreground">{session.user.name}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* XP Display */}
              <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10">
                <span className="text-xl">⭐</span>
                <span className="font-semibold">{session.user.xp || 0} XP</span>
              </div>

              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="px-4 py-2 rounded-full bg-muted hover:bg-muted/80 transition-colors"
              >
                Çıkış
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <section className="mb-8">
          <div className="card-hover p-8 rounded-3xl bg-gradient-to-br from-primary/20 to-accent/20 text-center">
            <h2 className="text-3xl font-bold mb-2">
              Hoş Geldin, {session.user.name.split(" ")[0]}! 👋
            </h2>
            <p className="text-muted-foreground text-lg">
              Çocuğunun gelişimini takip et, diğer velilerle bağlantı kur
            </p>
          </div>
        </section>

        {/* Quick Stats */}
        <section className="mb-8">
          <h3 className="text-2xl font-bold mb-4">Özet 📊</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card-hover p-6 rounded-3xl bg-card border-2 border-border/50 text-center">
              <div className="text-4xl mb-2">📚</div>
              <div className="text-3xl font-bold text-primary">0</div>
              <div className="text-muted-foreground">Tamamlanan Ders</div>
            </div>
            <div className="card-hover p-6 rounded-3xl bg-card border-2 border-border/50 text-center">
              <div className="text-4xl mb-2">🏆</div>
              <div className="text-3xl font-bold text-primary">0</div>
              <div className="text-muted-foreground">Kazanılan Rozet</div>
            </div>
            <div className="card-hover p-6 rounded-3xl bg-card border-2 border-border/50 text-center">
              <div className="text-4xl mb-2">🔥</div>
              <div className="text-3xl font-bold text-primary">0</div>
              <div className="text-muted-foreground">Gün Serisi</div>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="mb-8">
          <h3 className="text-2xl font-bold mb-4">Hızlı Eylemler ⚡</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href="/parent/children"
              className="card-hover p-6 rounded-3xl bg-card border-2 border-border/50 flex items-center gap-4"
            >
              <div className="text-4xl">👧</div>
              <div>
                <div className="font-bold text-lg">Çocuğumun Profili</div>
                <div className="text-muted-foreground">İlerlemeyi gör</div>
              </div>
            </Link>

            <Link
              href="/parent/lessons"
              className="card-hover p-6 rounded-3xl bg-card border-2 border-border/50 flex items-center gap-4"
            >
              <div className="text-4xl">📖</div>
              <div>
                <div className="font-bold text-lg">Ders Programı</div>
                <div className="text-muted-foreground">Bu haftanın konuları</div>
              </div>
            </Link>

            <Link
              href="/social"
              className="card-hover p-6 rounded-3xl bg-card border-2 border-border/50 flex items-center gap-4"
            >
              <div className="text-4xl">💬</div>
              <div>
                <div className="font-bold text-lg">Sosyal Feed</div>
                <div className="text-muted-foreground">Velilerle sohbet</div>
              </div>
            </Link>

            <Link
              href="/badges"
              className="card-hover p-6 rounded-3xl bg-card border-2 border-border/50 flex items-center gap-4"
            >
              <div className="text-4xl">🏅</div>
              <div>
                <div className="font-bold text-lg">Rozetler</div>
                <div className="text-muted-foreground">Başarıları gör</div>
              </div>
            </Link>
          </div>
        </section>

        {/* Child Profile Card (Placeholder) */}
        <section>
          <h3 className="text-2xl font-bold mb-4">Çocuğum 👶</h3>
          <div className="card-hover p-8 rounded-3xl bg-gradient-to-br from-primary/10 to-accent/10 text-center border-2 border-dashed border-border">
            <div className="text-6xl mb-4">➕</div>
            <h4 className="text-xl font-bold mb-2">Henüz Çocuk Eklenmedi</h4>
            <p className="text-muted-foreground mb-4">
              Çocuğunu ekleyerek ilerleme takibine başla
            </p>
            <button className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-semibold hover:scale-105 transition-transform">
              Çocuk Ekle
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}

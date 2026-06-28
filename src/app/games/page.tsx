"use client"

import Link from "next/link"
import { getAllGames, subjectLabels, colorClasses } from "@/games/registry"
import { Badge } from "@/components/ui/badge"
import type { Subject } from "@/types/game"

const tagMeta = {
  new: { label: "Yeni", className: "bg-[var(--color-neon-cyan)]/20 text-cyan-300" },
  popular: { label: "Popüler", className: "bg-[var(--color-neon-pink)]/20 text-pink-300" },
  hot: { label: "🔥 Ateş", className: "bg-orange-500/20 text-orange-300" },
}

const difficultyMeta = {
  easy: { label: "Kolay", className: "bg-emerald-500/20 text-emerald-300" },
  medium: { label: "Orta", className: "bg-amber-500/20 text-amber-300" },
  hard: { label: "Zor", className: "bg-red-500/20 text-red-300" },
}

export default function GamesPage() {
  const games = getAllGames()
  const subjects = [...new Set(games.map((g) => g.subject))] as Subject[]

  return (
    <div className="theme-neon min-h-[100dvh]">
      {/* Başlık */}
      <header className="bg-black/30 px-4 py-6 text-center">
        <h1 className="text-gradient-pink text-4xl font-bold sm:text-5xl">🎮 Oyunlar</h1>
        <p className="mt-2 text-[#b79cd6]">Oyna, öğren, yıldızlarını topla! ✨</p>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {/* Ders filtreleri */}
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          <button className="rounded-full bg-gradient-to-r from-[var(--color-neon-pink)] to-[var(--color-neon-purple)] px-4 py-2 text-sm font-bold text-white">
            Tümü
          </button>
          {subjects.map((s) => (
            <button
              key={s}
              className="rounded-full border border-[#b14bff] bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
            >
              {subjectLabels[s]}
            </button>
          ))}
        </div>

        {/* Oyun kartları */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => {
            const diff = difficultyMeta[game.difficulty]
            return (
              <Link
                key={game.id}
                href={`/games/${game.id}`}
                className="group relative overflow-hidden rounded-3xl border border-white/10 bg-card/60 p-6 backdrop-blur transition-all hover:-translate-y-1 hover:border-[var(--color-neon-pink)]/50 hover:shadow-2xl hover:shadow-pink-500/20"
              >
                {/* Etiketler */}
                <div className="absolute right-3 top-3 flex flex-col gap-1">
                  {game.tags?.map((t) => (
                    <Badge key={t} className={tagMeta[t].className}>
                      {tagMeta[t].label}
                    </Badge>
                  ))}
                  {game.premium && (
                    <Badge className="bg-[var(--color-neon-gold)]/20 text-amber-300">👑 Premium</Badge>
                  )}
                </div>

                {/* İkon */}
                <div
                  className={`mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br ${colorClasses[game.color]} text-4xl shadow-lg transition-transform group-hover:scale-110 group-hover:rotate-6`}
                >
                  {game.icon}
                </div>

                {/* Başlık */}
                <h2 className="text-xl font-bold text-white">{game.name}</h2>
                {game.tagline && (
                  <p className="text-gradient-gold text-sm font-semibold">{game.tagline}</p>
                )}
                <p className="mt-1 text-sm text-[#b79cd6]">{game.description}</p>

                {/* Alt bilgi */}
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                  <div className="flex gap-2">
                    <Badge className={diff.className}>{diff.label}</Badge>
                    <Badge className="bg-white/5 text-white/70">
                      {subjectLabels[game.subject]}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="flex items-center gap-0.5 text-amber-300">⭐ {game.baseXp}</span>
                    <span className="flex items-center gap-0.5 text-amber-200">🪙 {game.baseCoins ?? 0}</span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {/* Yeni oyun ekleme notu */}
        <div className="mt-10 rounded-2xl border border-dashed border-[#b14bff]/40 bg-white/5 p-4 text-center text-sm text-[#b79cd6]">
          ✦ Yeni oyunlar yakında geliyor! Her oyun eklendiğinde burada görünür.
        </div>
      </main>
    </div>
  )
}

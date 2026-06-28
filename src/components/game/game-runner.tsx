"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { getGame } from "@/games/registry"
import type { GameProps } from "@/types/game"
import { Loader2 } from "lucide-react"

/**
 * GameRunner — bir oyunu id ile lazy yükleyip çalıştırır.
 * Hem /oyun/[id] (çocuk, aktif profile XP işler) hem de istenirse
 * başka yerlerde ortak kullanılır. Oyun kendi GameShell'ini render eder.
 *
 * XP işleme: oyun bittiğinde oyunun kendisi submitGameResult() çağırır →
 * /api/game/session (aktif çocuk cookie'den okunur). Burada ekstra bir şey yok.
 */
export function GameRunner({
  id,
  backHref = "/oyun",
  onGameEnd,
}: {
  id: string
  backHref?: string
  onGameEnd?: GameProps["onGameEnd"]
}) {
  const router = useRouter()
  const config = getGame(id)

  const GameComponent = React.useMemo(() => {
    if (!config) return null
    return React.lazy(config.component)
  }, [config])

  const handleEnd = React.useCallback(
    (result: Parameters<GameProps["onGameEnd"]>[0]) => {
      onGameEnd?.(result)
    },
    [onGameEnd]
  )

  if (!config) {
    return (
      <div className="theme-neon grid min-h-[100dvh] place-items-center p-8 text-center">
        <div>
          <div className="mb-4 text-6xl">🤔</div>
          <h1 className="mb-2 text-2xl font-bold text-white">Oyun bulunamadı</h1>
          <p className="mb-6 text-[#b79cd6]">"{id}" adlı oyun yok.</p>
          <button
            onClick={() => router.push(backHref)}
            className="rounded-full bg-gradient-to-r from-[var(--color-neon-pink)] to-[var(--color-neon-purple)] px-6 py-3 font-bold text-white"
          >
            ← Geri
          </button>
        </div>
      </div>
    )
  }

  return (
    <React.Suspense
      fallback={
        <div className="theme-neon grid min-h-[100dvh] place-items-center">
          <div className="text-center">
            <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-[var(--color-neon-pink)]" />
            <p className="text-lg text-[#b79cd6]">{config.name} yükleniyor...</p>
          </div>
        </div>
      }
    >
      {GameComponent && <GameComponent onGameEnd={handleEnd} />}
    </React.Suspense>
  )
}

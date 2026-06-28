"use client"

import * as React from "react"
import { use } from "react"
import { useRouter } from "next/navigation"
import { getGame } from "@/games/registry"
import type { GameProps } from "@/types/game"
import { Loader2 } from "lucide-react"

/**
 * Tek oyun sayfası. Registry'den oyunu bulur, component'ini lazy yükler.
 * Yeni oyun eklendiğinde bu sayfanın DEĞİŞMESİ gerekmez — otomatik çalışır.
 */
export default function GamePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const config = getGame(id)

  // Component'i lazy yükle (next/dinamik yerine doğrudan React.lazy)
  const GameComponent = React.useMemo(() => {
    if (!config) return null
    return React.lazy(config.component)
  }, [config])

  const handleGameEnd = React.useCallback((_result: Parameters<GameProps["onGameEnd"]>[0]) => {
    // Faz 1'de: sonucu kullanıcı state'ine yansıt, rozet kontrolü yap
    // Şimdilik boş — backend hazır olunca doldurulur
  }, [])

  if (!config) {
    return (
      <div className="theme-neon grid min-h-[100dvh] place-items-center p-8 text-center">
        <div>
          <div className="mb-4 text-6xl">🤔</div>
          <h1 className="mb-2 text-2xl font-bold text-white">Oyun bulunamadı</h1>
          <p className="mb-6 text-[#b79cd6]">"{id}" adlı oyun henüz yok.</p>
          <button
            onClick={() => router.push("/games")}
            className="rounded-full bg-gradient-to-r from-[var(--color-neon-pink)] to-[var(--color-neon-purple)] px-6 py-3 font-bold text-white"
          >
            ← Oyunlara Dön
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
      {GameComponent && <GameComponent onGameEnd={handleGameEnd} />}
    </React.Suspense>
  )
}

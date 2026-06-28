"use client"

import * as React from "react"
import { ArrowLeft, Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScoreStat, ScoreBoard } from "./score-board"
import { cn } from "@/lib/utils"
import { isMuted, toggleMuted, subscribeMuted } from "@/lib/sound"

/**
 * GameShell — her oyunu saran ortak iskelet. ornek.html'deki header +
 * main yapısının genelleştirilmiş hali. Tek yaz, her oyunda kullan.
 *
 * Sağlar:
 *  - Geri butonu (oyun listesine dön)
 *  - Başlık + alt başlık
 *  - Üst score board (süre, hamle, skor...)
 *  - Duraklat/devam
 *  - Oyun alanı (children)
 *  - Neon tema otomatik uygulanır
 *
 * Kullanım:
 * <GameShell title="Çarpım Yıldızları" subtitle="Eşleştir, çöz!"
 *   onBack={()=>router.push('/games')} stats={[...]}>
 *   <OyunAlani />
 * </GameShell>
 */
export interface GameShellProps {
  title: string
  subtitle?: string
  icon?: string
  stats?: ScoreStat[]
  onBack?: () => void
  /** Duraklatma desteği (oyun durumu callback) */
  onPause?: () => void
  onResume?: () => void
  children: React.ReactNode
  className?: string
}

export function GameShell({
  title,
  subtitle,
  icon = "✦",
  stats,
  onBack,
  onPause,
  onResume,
  children,
  className,
}: GameShellProps) {
  const [paused, setPaused] = React.useState(false)

  // Sessize alma tercihi (localStorage) — useSyncExternalStore ile SSR-güvenli.
  // Sunucuda/ilk render'da false döner, hidrasyondan sonra gerçek değere senkronlanır.
  const muted = React.useSyncExternalStore(
    subscribeMuted,
    () => isMuted(),
    () => false
  )

  return (
    <div className="theme-neon flex min-h-[100dvh] flex-col overflow-hidden">
      {/* Header */}
      <header className="z-10 flex flex-wrap items-center gap-3 bg-black/30 p-3 sm:p-4">
        {onBack && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            aria-label="Geri"
            className="shrink-0 text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}

        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="text-2xl">{icon}</span>
          <div className="min-w-0">
            <h1 className="truncate text-gradient-pink text-xl font-bold sm:text-3xl">
              {title}
            </h1>
            {subtitle && (
              <p className="truncate text-xs text-[#b79cd6] sm:text-sm">{subtitle}</p>
            )}
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          aria-label={muted ? "Sesi aç" : "Sesi kapat"}
          title={muted ? "Sesi aç" : "Sesi kapat"}
          className="shrink-0 text-xl text-white hover:bg-white/10"
          onClick={() => toggleMuted()}
        >
          {muted ? "🔇" : "🔊"}
        </Button>

        {(onPause || onResume) && (
          <Button
            variant="ghost"
            size="icon"
            aria-label={paused ? "Devam et" : "Duraklat"}
            className="shrink-0 text-white hover:bg-white/10"
            onClick={() => {
              if (paused) {
                onResume?.()
                setPaused(false)
              } else {
                onPause?.()
                setPaused(true)
              }
            }}
          >
            {paused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
          </Button>
        )}
      </header>

      {/* Score board */}
      {stats && stats.length > 0 && (
        <div className="px-3 py-2">
          <ScoreBoard stats={stats} />
        </div>
      )}

      {/* Oyun alanı */}
      <main className="flex flex-1 items-center justify-center p-3 sm:p-4">
        <div className={cn("w-full max-w-3xl", className)}>{children}</div>
      </main>

      {/* Duraklatma perdesi */}
      {paused && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 backdrop-blur-sm">
          <div className="text-center">
            <div className="mb-4 text-6xl">⏸️</div>
            <p className="mb-6 text-2xl font-bold text-white">Duraklatıldı</p>
            <Button
              variant="gold"
              size="lg"
              onClick={() => {
                onResume?.()
                setPaused(false)
              }}
            >
              <Play className="h-5 w-5" /> Devam Et
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

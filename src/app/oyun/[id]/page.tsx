"use client"

import { use, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { GameRunner } from "@/components/game/game-runner"

/**
 * /oyun/[id] — aktif çocuk bağlamında bir oyun çalıştırır.
 * Aktif çocuk yoksa "Kim oynuyor?" seçimine yönlendir (XP'nin kaydedilmesi için).
 * Oyun bittiğinde oyun kendisi /api/game/session'a POST atar (cookie'den çocuk).
 */
export default function PlayGamePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [ok, setOk] = useState(false)

  useEffect(() => {
    let active = true
    fetch("/api/parent/active-child")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return
        if (!data.child) {
          router.replace("/parent/play")
          return
        }
        setOk(true)
        setReady(true)
      })
      .catch(() => {
        if (active) setReady(true)
      })
    return () => {
      active = false
    }
  }, [router])

  if (!ready || !ok) {
    return (
      <div className="theme-neon grid min-h-[100dvh] place-items-center text-[#b79cd6]">
        Yükleniyor...
      </div>
    )
  }

  return <GameRunner id={id} backHref="/oyun" />
}

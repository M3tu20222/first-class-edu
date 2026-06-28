"use client"

import { useEffect } from "react"

/**
 * Service Worker kaydı (Faz 6 PWA).
 * Yalnızca production'da kaydolur (dev'de HMR'ı bozmamak için).
 */
export function RegisterPwa() {
  useEffect(() => {
    if (
      "serviceWorker" in navigator &&
      process.env.NODE_ENV === "production"
    ) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // SW kaydı başarısız olursa sessiz geç (kritik değil)
      })
    }
  }, [])

  return null
}

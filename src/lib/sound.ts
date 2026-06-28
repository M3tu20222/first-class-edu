"use client"

/**
 * Oyun Ses Motoru — Web Audio API ile SENTEZ (ses dosyası YOK).
 *
 * Neden dosyasız?
 *   - 0 byte indirme, gecikmesiz, offline/PWA uyumlu, telif yok.
 *   - Vercel/sunucu ile İLGİSİ YOK: ses tamamen tarayıcıda üretilir.
 *     (Vercel sadece statik dosya servis eder; ses istemci tarafıdır.)
 *
 * Kullanım:
 *   import { playCorrect, playWrong, playWin } from "@/lib/sound"
 *   playWrong()   // yanlış cevapta: alçak "buzz" + tablette titreşim
 *
 * Sessize alma: isMuted/setMuted/toggleMuted (tercih localStorage'da saklanır).
 */

let ctx: AudioContext | null = null
const MUTE_KEY = "oyun_ses_kapali"

/** AudioContext'i tembel oluştur + (tarayıcı autoplay politikası) resume et.
 *  İlk kullanıcı dokunuşundan sonra çağrıldığı için ses açılır. */
function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  if (ctx.state === "suspended") void ctx.resume()
  return ctx
}

// ── Sessize alma tercihi ────────────────────────────────────────
export function isMuted(): boolean {
  if (typeof window === "undefined") return false
  try {
    return window.localStorage.getItem(MUTE_KEY) === "1"
  } catch {
    return false
  }
}

// Aynı sekmedeki dinleyiciler (useSyncExternalStore için) — 'storage' eventi
// sadece DİĞER sekmelerde tetiklendiğinden kendi event'imizi yayınlıyoruz.
const listeners = new Set<() => void>()

export function subscribeMuted(cb: () => void): () => void {
  listeners.add(cb)
  if (typeof window !== "undefined") window.addEventListener("storage", cb)
  return () => {
    listeners.delete(cb)
    if (typeof window !== "undefined") window.removeEventListener("storage", cb)
  }
}

export function setMuted(m: boolean): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(MUTE_KEY, m ? "1" : "0")
  } catch {
    /* localStorage kapalıysa sessizce geç */
  }
  listeners.forEach((cb) => cb())
}

export function toggleMuted(): boolean {
  const next = !isMuted()
  setMuted(next)
  return next
}

// ── Düşük seviye ton üreticileri ────────────────────────────────
interface ToneOpts {
  freq: number
  durationMs: number
  type?: OscillatorType
  gain?: number
  delayMs?: number
}

/** Sabit frekanslı tek nota (yumuşak iniş zarfıyla) */
function tone({ freq, durationMs, type = "triangle", gain = 0.18, delayMs = 0 }: ToneOpts): void {
  const ac = getCtx()
  if (!ac) return
  const t0 = ac.currentTime + delayMs / 1000
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  g.gain.setValueAtTime(gain, t0)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + durationMs / 1000)
  osc.connect(g).connect(ac.destination)
  osc.start(t0)
  osc.stop(t0 + durationMs / 1000)
}

/** Frekansı kayan nota — yanlış için inen "buzz" hissi */
function glide(
  fromFreq: number,
  toFreq: number,
  durationMs: number,
  type: OscillatorType = "sawtooth",
  gain = 0.14
): void {
  const ac = getCtx()
  if (!ac) return
  const t0 = ac.currentTime
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(fromFreq, t0)
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, toFreq), t0 + durationMs / 1000)
  g.gain.setValueAtTime(gain, t0)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + durationMs / 1000)
  osc.connect(g).connect(ac.destination)
  osc.start(t0)
  osc.stop(t0 + durationMs / 1000)
}

/** Tablet/telefonda kısa titreşim (destekleniyorsa) */
function buzz(ms: number | number[]): void {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(ms)
    } catch {
      /* yoksay */
    }
  }
}

// ── Oyun sesleri (dışa açık) ────────────────────────────────────

/** Doğru cevap: neşeli yükselen arpej (do-mi-sol) */
export function playCorrect(): void {
  if (isMuted()) return
  tone({ freq: 660, durationMs: 120, gain: 0.18, delayMs: 0 })
  tone({ freq: 880, durationMs: 140, gain: 0.18, delayMs: 85 })
  tone({ freq: 1175, durationMs: 200, gain: 0.16, delayMs: 190 })
}

/** Yanlış cevap: alçak inen buzz + kısa titreşim (korkutmadan, net olumsuz) */
export function playWrong(): void {
  if (isMuted()) {
    buzz(90) // ses kapalı olsa bile dokunsal geri bildirim kalsın
    return
  }
  glide(240, 130, 300, "sawtooth", 0.16)
  buzz(120)
}

/** Oyun bitti / kazandı: küçük zafer fanfarı (do-mi-sol-do) */
export function playWin(): void {
  if (isMuted()) return
  const notes = [523, 659, 784, 1047]
  notes.forEach((f, i) =>
    tone({ freq: f, durationMs: 220, gain: 0.18, delayMs: i * 130 })
  )
  buzz([60, 40, 90])
}

/** Hafif "tık" — seçim/dokunuş geri bildirimi */
export function playClick(): void {
  if (isMuted()) return
  tone({ freq: 420, durationMs: 45, type: "square", gain: 0.07 })
}

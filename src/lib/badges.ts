import type { ChildProfile, GameSession } from "@/types/child"

/**
 * Rozet Motoru — oyun sonunda koşulları denetler, yeni rozetleri döndürür.
 * Faz 1'in "Rozet Motoru" bölümü. Faz 3'te rozet koleksiyonu UI'ı bunu kullanır.
 */

export type BadgeRarity = "common" | "rare" | "epic" | "legendary"

export interface BadgeDef {
  id: string
  name: string
  icon: string
  description: string
  rarity: BadgeRarity
}

/** İlk rozet seti (Faz 1) */
export const BADGES: BadgeDef[] = [
  { id: "ilk-adim", name: "İlk Adım", icon: "🎯", description: "İlk oyununu oynadın!", rarity: "common" },
  { id: "carpim-ustasi", name: "Çarpım Ustası", icon: "✖️", description: "Çarpım Yıldızları'nı oynadın", rarity: "common" },
  { id: "kusursuz", name: "Kusursuz", icon: "💯", description: "Bir oyunu 0 hatayla bitir", rarity: "rare" },
  { id: "simsek-hiz", name: "Şimşek Hız", icon: "⚡", description: "Bir oyunu 30 sn altında bitir", rarity: "rare" },
  { id: "ates-hatti", name: "Ateş Hattı", icon: "🔥", description: "3 gün üst üste oyna", rarity: "rare" },
  { id: "yildiz-avcisi", name: "Yıldız Avcısı", icon: "🌟", description: "1000 XP topla", rarity: "epic" },
]

export function getBadge(id: string): BadgeDef | undefined {
  return BADGES.find((b) => b.id === id)
}

export interface BadgeCheckContext {
  /** Güncel (bu oturumun XP/streak'i yansımış) çocuk profili */
  child: ChildProfile
  /** Az önce kaydedilen oyun oturumu */
  session: GameSession
  /** Bu oturum DAHİL toplam oyun sayısı */
  totalGames: number
}

/**
 * Koşulları denetle → çocukta HENÜZ OLMAYAN rozet id'lerini döndür.
 * recordGameSession bunu çağırır, sonucu child.badgeIds'e ekler.
 */
export function checkBadges(ctx: BadgeCheckContext): string[] {
  const { child, session, totalGames } = ctx
  const earned = new Set(child.badgeIds ?? [])
  const newly: string[] = []

  const conditions: Record<string, boolean> = {
    "ilk-adim": totalGames >= 1,
    "carpim-ustasi": session.gameId === "carpim-yildizlari",
    "kusursuz": !!session.perfect,
    "simsek-hiz": session.durationSec < 30,
    "ates-hatti": (child.streak?.count ?? 0) >= 3,
    "yildiz-avcisi": (child.xp ?? 0) >= 1000,
  }

  for (const badge of BADGES) {
    if (conditions[badge.id] && !earned.has(badge.id)) {
      newly.push(badge.id)
    }
  }
  return newly
}

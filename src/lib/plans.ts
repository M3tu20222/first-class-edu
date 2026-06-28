/**
 * Abonelik Planları & Freemium yetkileri — Faz 5.
 *
 * Plan hiyerarşisi: Ücretsiz < Veli Premium < Aile < Okul
 * Yetkiler (entitlements) plana göre değişir: reklamsız, premium oyunlar,
 * detaylı rapor, sınırsız avatar, çok çocuk.
 *
 * Çocuğun gördüğü "kilit" mekanikleri plana bağlı:
 *   - premium oyunlar kilitli (Free plan)
 *   - günlük oyun limiti (Free: 5 oyun/gün)
 *   - detaylı rapor (Premium)
 *
 * NOT: Gerçek plan durumu veli'nin `subscription` alanından okunur. Ödeme
 * altyapısı (Faz 5 iyzico) canlanana kadar herkes Ücretsiz planındadır.
 */

export type PlanId = "free" | "premium" | "family" | "school"

export interface PlanDef {
  id: PlanId
  name: string
  priceMonthly: number // ₺
  icon: string
  tagline: string
  features: string[]
  premium: boolean
}

export const PLANS: PlanDef[] = [
  {
    id: "free",
    name: "Ücretsiz",
    priceMonthly: 0,
    icon: "🌱",
    tagline: "Başlangıç",
    features: [
      "7 oyun",
      "Temel rozetler",
      "Günlük 5 oyun limiti",
      "Temel veli raporu",
    ],
    premium: false,
  },
  {
    id: "premium",
    name: "Veli Premium",
    priceMonthly: 49,
    icon: "⭐",
    tagline: "Reklamsız + tüm oyunlar",
    features: [
      "Tüm oyunlar (premium dahil)",
      "Reklamsız",
      "Detaylı veli raporu",
      "Sınırsız avatar",
      "Sınırsız günlük oyun",
    ],
    premium: true,
  },
  {
    id: "family",
    name: "Aile",
    priceMonthly: 79,
    icon: "👨‍👩‍👧",
    tagline: "3 çocuk + aile lideri",
    features: [
      "3 çocuk profili",
      "Tüm Premium özellikler",
      "Aile lider tablosu",
      "Öncelikli destek",
    ],
    premium: true,
  },
  {
    id: "school",
    name: "Okul",
    priceMonthly: 19,
    icon: "🏫",
    tagline: "Öğrenci başı/ay",
    features: [
      "Ödev atama",
      "Sınıf & kurum raporu",
      "Sınırsız öğrenci",
      "MEB kazanım takibi",
    ],
    premium: true,
  },
]

export function getPlan(id: PlanId): PlanDef {
  return PLANS.find((p) => p.id === id) ?? PLANS[0]
}

/** Bir plan "premium" (ücretli) mi? */
export function isPremiumPlan(planId: PlanId): boolean {
  return getPlan(planId).premium
}

/** Günlük ücretsiz oyun limiti */
export const FREE_DAILY_GAME_LIMIT = 5

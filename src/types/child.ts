/**
 * Çocuk Profili + Oyun Oturumu tipleri.
 *
 * NOT: Bu proje Prisma KULLANMIYOR. Veri katmanı native mongodb driver
 * (src/lib/mongodb.ts → getDb()). Aşağıdaki interface'ler koleksiyonların
 * KAYNAK DOĞRULUĞUDUR — şemasız MongoDB'de TS tipleri = şemamız.
 * (prisma/schema.prisma eski okul-yönetimi tasarımıdır, kullanılmıyor.)
 *
 * Koleksiyonlar:
 *   - users           → veli/öğretmen/öğrenci HESAPLARI (login yapan)
 *   - childProfiles   → çocuk PROFiLLERİ (e-postasız, veli altında, oyun oynayan)
 *   - gameSessions    → her oyunun TAM istatistik kaydı
 */

/** Günlük seri (streak) durumu */
export interface Streak {
  count: number // kaç gün üst üste
  lastActiveDate: string | null // "YYYY-MM-DD" — o gün oynadıysa seri devam eder
}

/**
 * Çocuk Profili — veli hesabı altında, e-postasız.
 * Oyun durumu (xp/level/coins/streak/badges) BURADA yaşar, veli User'ında değil.
 */
export interface ChildProfile {
  _id?: string
  parentId: string // → users._id (ObjectId string)
  name: string
  avatar: string // emoji, örn "🦊"
  grade: number // sınıf (varsayılan 2)
  pin?: string // opsiyonel profil kilidi (hash) — şimdilik kullanılmıyor

  // Gamification durumu
  xp: number
  level: number
  coins: number
  streak: Streak
  badgeIds: string[]

  // Dükkan envanteri (Faz 3) — satın alınan item id'leri
  ownedItems?: string[]

  // Ekran süresi kontrolü (Faz 4)
  screenTime?: ScreenTimeConfig

  createdAt?: Date
  updatedAt?: Date
}

/** Veli tarafından belirlenen ekran süresi kısıtı (Faz 4) */
export interface ScreenTimeConfig {
  /** Günlük maksimum oyun süresi (dakika). 0/undefined = limitsiz */
  dailyLimitMin?: number
  /** Bugün oynanan süre (saniye) — her gün sıfırlanır */
  todaySec?: number
  /** todaySec'in ait olduğu gün "YYYY-MM-DD" */
  todayDate?: string
}

/** Günlük görev tanımı (katalog) */
export interface QuestDef {
  id: string
  label: string
  icon: string
  /** quest ilerleme tipi */
  type: "play_games" | "correct_answers" | "try_new_game" | "perfect_game"
  goal: number
  rewardCoins: number
}

/** Çocuğun belirli bir gün için görev durumu (DB'ye yazılır) */
export interface DailyQuestState {
  _id?: string
  childProfileId: string
  parentId: string
  date: string // "YYYY-MM-DD"
  quests: { defId: string; progress: number; claimed: boolean }[]
  createdAt?: Date
}

/** Dükkan item tanımı (katalog) */
export interface ShopItemDef {
  id: string
  name: string
  emoji: string
  category: "avatar" | "theme"
  price: number
  rarity?: "common" | "rare" | "epic"
}

/** Yeni çocuk oluştururken veli formundan gelen veri */
export interface CreateChildInput {
  name: string
  avatar: string
  grade: number
}

/**
 * Oyun Oturumu — bir oyun oynanışının TAM kaydı.
 * Veli panelindeki tüm istatistikler bu koleksiyondan toplanır.
 */
export interface GameSession {
  _id?: string
  childProfileId: string // → childProfiles._id
  parentId: string // → users._id (veli erişim kontrolü için)

  gameId: string // "carpim-yildizlari"
  subject: string // "math" | "turkish" | ...

  // Skor
  score: number
  correct: number
  total: number
  durationSec: number
  perfect: boolean

  // Ödül (bu oturumda kazanılan)
  xpEarned: number
  coinsEarned: number

  // Oyuna özel ek veri (örn. hangi çarpım tablosu)
  meta?: Record<string, unknown>

  playedAt: Date
}

/** İstatistik özeti — veli paneli / çocuk detay için */
export interface ChildStats {
  totalGames: number
  totalXp: number
  totalCoins: number
  totalCorrect: number
  totalQuestions: number
  accuracy: number // 0-1
  bestScore: number
  bySubject: Record<string, { count: number; xp: number }>
  byGame: Record<string, { count: number; bestScore: number }>
  recentSessions: GameSession[]
}

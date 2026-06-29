/**
 * Oyun tipleri — tüm oyunlar bu sözleşmelere uyar.
 *
 * Bir oyun eklemek için 3 şart:
 *   1) Bir GameConfig tanımla (registry'ye kaydet)
 *   2) React component'in oyun alanını render etsin
 *   3) Oyun bitince GameResult üret → submitGameResult() ile kaydet
 */

/** Ders alanı (MEB müfredatıyla eşleştirilebilir) */
export type Subject =
  | "math"
  | "turkish"
  | "science"
  | "social"
  | "art"
  | "music"
  | "pe"
  | "general"

/** Zorluk */
export type Difficulty = "easy" | "medium" | "hard"

/** Renk teması (oyun kartı vurgusu) */
export type GameColor = "pink" | "cyan" | "gold" | "purple" | "green" | "orange" | "red"

/**
 * GameConfig — bir oyunun statik tanımı.
 * Registry'ye bu eklenir. /games sayfası bunu listeler.
 */
export interface GameConfig {
  /** Benzersiz kimlik (URL'de kullanılır: /games/[id]) */
  id: string
  /** Görünen ad */
  name: string
  /** Emoji/ikon */
  icon: string
  /** Kısa açıklama */
  description: string
  /** Slogan (örnek: "Eşleştir, çöz, parılda!") */
  tagline?: string
  /** Renk teması */
  color: GameColor
  /** Ders */
  subject: Subject
  /** Zorluk */
  difficulty: Difficulty
  /** MEB kazanımları (opsiyonel, ileride öğretmen ödevi için) */
  outcomes?: string[]
  /** Temel XP ödülü (skora göre değişebilir) */
  baseXp: number
  /** Jeton ödülü */
  baseCoins?: number
  /** Oyunun React component yolu (dinamik import için) */
  component: () => Promise<{ default: React.ComponentType<GameProps> }>
  /** Premium mu (kilitli)? */
  premium?: boolean
  /** "Yeni" / "Popüler" gibi etiketler */
  tags?: ("new" | "popular" | "hot")[]
}

/**
 * GameProps — her oyun component'inin aldığı ortak props.
 * Oyun alanını render eder, bitince onGameEnd çağırır.
 */
export interface GameProps {
  /** Oyun bittiğinde çağrılır — skoru kaydet */
  onGameEnd: (result: GameResult) => void
  /** Oyun başlangıç seviyesi/zorluk (aynı oyun farklı seviye) */
  level?: number | string
  /** Opsiyonel ayarlar (oyuna özel) */
  settings?: Record<string, unknown>
}

/**
 * GameResult — oyun bittiğinde dönen standart sonuç.
 * Tüm oyunlar bunu üretir → API'ye gönderilir → XP/jeton/rozet hesaplanır.
 */
export interface GameResult {
  /** Hangi oyun */
  gameId: string
  /** 0-100 arası normalize skor (lider tablosu/sıralama için) */
  score: number
  /** Doğru cevap sayısı */
  correct: number
  /** Toplam soru/hamle */
  total: number
  /** Saniye cinsinden süre */
  durationSec: number
  /** Kusursuz mu (0 hata) — rozet koşulu */
  perfect?: boolean
  /** Oyuna özel ek veri */
  meta?: Record<string, unknown>
}

/**
 * GameSessionResponse — API'nin oyuna döndüğü cevap.
 * XP/jeton kazanç + yeni rozetler + seviye atlama bilgisi.
 */
export interface GameSessionResponse {
  xpEarned: number
  coinsEarned: number
  newBadges: string[]
  leveledUp: boolean
  newLevel?: number
  /** Yeni toplam XP (UI güncellemesi için) */
  totalXp: number
}

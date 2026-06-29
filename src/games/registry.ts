import type { GameConfig, GameResult, GameSessionResponse, Subject } from "@/types/game"

/**
 * Oyun Registry — merkezi oyun kütüphanesi.
 *
 * YENİ OYUN EKLEMEK (3 adım):
 *   1. src/games/<oyun-adi>/ klasörü aç, içinde Game.tsx yaz
 *      (GameShell + FlipCard + ScoreBoard + WinModal kullan)
 *   2. Aşağıdaki games[] array'ine bir GameConfig ekle:
 *        component: () => import("./<oyun-adi>/Game").then(m => m.default)
 *   3. Bitti. /games sayfasında otomatik görünür, ödev atanabilir, XP verir.
 *
 * Backend, sorgulama, kart render — hiçbiriyle uğraşma. Sadece config ekle.
 */

// ────────────────────────────────────────────────────────────
//  OYUNLAR
// ────────────────────────────────────────────────────────────

export const games: GameConfig[] = [
  {
    id: "carpim-yildizlari",
    name: "Çarpım Yıldızları",
    icon: "✖️",
    description: "Çarpma işlemini eşleştirerek öğren. Hafıza kartlarıyla çarpım tablosu!",
    tagline: "Eşleştir, çöz, parılda!",
    color: "pink",
    subject: "math",
    difficulty: "medium",
    outcomes: ["Çarpım tablosunu hatırlar", "Hızlı zihinsel çarpma"],
    baseXp: 30,
    baseCoins: 15,
    component: () => import("./carpim-yildizlari/Game"),
    tags: ["popular"],
  },
  {
    id: "hizli-toplayici",
    name: "Hızlı Toplayıcı",
    icon: "➕",
    description: "Sayıları topla, doğru sonucu bul. Zamanla yarış!",
    tagline: "Topla, kazan, parılda!",
    color: "green",
    subject: "math",
    difficulty: "easy",
    outcomes: ["Zihinsel toplama", "Toplama işlemi akıcılığı"],
    baseXp: 25,
    baseCoins: 10,
    component: () => import("./hizli-toplayici/Game"),
    tags: ["new"],
  },
  {
    id: "cikarma-treni",
    name: "Çıkarma Treni",
    icon: "🚂",
    description: "Çıkarma işlemini çöz, doğru vagona bin. Zamanla yarış!",
    tagline: "Çıkar, kazan, çuf çuf!",
    color: "cyan",
    subject: "math",
    difficulty: "easy",
    outcomes: ["Zihinsel çıkarma", "Çıkarma işlemi akıcılığı"],
    baseXp: 26,
    baseCoins: 11,
    component: () => import("./cikarma-treni/Game"),
    tags: ["new"],
  },
  {
    id: "ritmik-sayma",
    name: "Ritmik Sayma",
    icon: "🔢",
    description: "Örüntüdeki eksik sayıyı bul: 2, 4, ?, 8. İkişer, beşer, onar say!",
    tagline: "Örüntüyü yakala!",
    color: "purple",
    subject: "math",
    difficulty: "medium",
    outcomes: ["İkişer/beşer/onar ritmik sayma", "Sayı örüntüleri"],
    baseXp: 30,
    baseCoins: 14,
    component: () => import("./ritmik-sayma/Game"),
    tags: ["new"],
  },
  {
    id: "sayi-bulmaca",
    name: "Sayı Bulmaca",
    icon: "🔍",
    description: "Eksik sayıyı bul: 3 + ? = 10. Mantık ve işlem bir arada!",
    tagline: "Eksik parçayı bul!",
    color: "cyan",
    subject: "math",
    difficulty: "easy",
    outcomes: ["İşlemde bilinmeyeni bulma", "Toplama-çıkarma ilişkisi"],
    baseXp: 28,
    baseCoins: 12,
    component: () => import("./sayi-bulmaca/Game"),
    tags: ["new"],
  },
  {
    id: "saat-okuma",
    name: "Saat Okuma",
    icon: "🕐",
    description: "Akrep ve yelkovandan saati oku. Tam saatler ve çeyrekler!",
    tagline: "Zamanı yakala!",
    color: "purple",
    subject: "math",
    difficulty: "medium",
    outcomes: ["Analog saati okuma", "Tam saat ve çeyrekleri öğrenme"],
    baseXp: 28,
    baseCoins: 12,
    component: () => import("./saat-okuma/Game"),
  },
  {
    id: "kelime-hafizasi",
    name: "Kelime Hafızası",
    icon: "🃏",
    description: "Kelimeyi resmiyle eşleştir. Hafızanı güçlendir!",
    tagline: "Eşleştir, hatırla!",
    color: "pink",
    subject: "turkish",
    difficulty: "easy",
    outcomes: ["Kelime hazinesi", "Görsel eşleştirme"],
    baseXp: 26,
    baseCoins: 12,
    component: () => import("./kelime-hafizasi/Game"),
    tags: ["new"],
  },
  {
    id: "hece-avi",
    name: "Hece Avı",
    icon: "🔤",
    description: "Heceleri doğru sıraya diz, kelimeyi oluştur!",
    tagline: "Heceleri avla!",
    color: "orange",
    subject: "turkish",
    difficulty: "medium",
    outcomes: ["Heceleme", "Kelime oluşturma"],
    baseXp: 30,
    baseCoins: 14,
    component: () => import("./hece-avi/Game"),
  },
  {
    id: "zit-anlamlilar",
    name: "Zıt Anlamlılar",
    icon: "🔁",
    description: "Kelimenin zıttını bul: büyük ↔ küçük. Kelime hazineni büyüt!",
    tagline: "Zıttını yakala!",
    color: "orange",
    subject: "turkish",
    difficulty: "easy",
    outcomes: ["Zıt anlamlı kelimeler", "Kelime hazinesi"],
    baseXp: 27,
    baseCoins: 12,
    component: () => import("./zit-anlamlilar/Game"),
    tags: ["new"],
  },
  {
    id: "canlilar-siniflandirma",
    name: "Canlılar Dünyası",
    icon: "🐾",
    description: "Hayvanları doğru gruba ayır: memeli, kuş, balık...",
    tagline: "Sınıflandır, öğren!",
    color: "green",
    subject: "science",
    difficulty: "easy",
    outcomes: ["Canlıları sınıflandırma", "Yaşam gruplarını tanıma"],
    baseXp: 26,
    baseCoins: 12,
    component: () => import("./canlilar-siniflandirma/Game"),
    tags: ["new"],
  },
  // ── Hayat Bilgisi (science) — yeni oyunlar ──
  {
    id: "trafik-dedektifi",
    name: "Trafik Dedektifi",
    icon: "🚦",
    description: "Trafik işaretlerinin anlamını bul. Yol güvenliği!",
    tagline: "İşareti çöz, güvende kal!",
    color: "red",
    subject: "science",
    difficulty: "easy",
    outcomes: ["Temel trafik işaretlerini tanıma", "Yol güvenliği"],
    baseXp: 28,
    baseCoins: 13,
    component: () => import("./trafik-dedektifi/Game"),
    tags: ["new"],
  },
  {
    id: "saglikli-tabak",
    name: "Sağlıklı Tabağım",
    icon: "🍽️",
    description: "Yiyecekleri doğru gruba koy: çok ye, az ye, bazen.",
    tagline: "Sağlıklı beslen!",
    color: "green",
    subject: "science",
    difficulty: "easy",
    outcomes: ["Sağlıklı beslenme alışkanlıkları", "Yiyecek gruplarını ayırt etme"],
    baseXp: 27,
    baseCoins: 12,
    component: () => import("./saglikli-tabak/Game"),
    tags: ["new"],
  },
  {
    id: "mevsim-eslestirme",
    name: "Mevsim Eşleştirme",
    icon: "🌦️",
    description: "Doğa olaylarını doğru mevsime eşleştir: kar, çiçek, yaprak...",
    tagline: "Mevsimleri yakala!",
    color: "cyan",
    subject: "science",
    difficulty: "easy",
    outcomes: ["Mevsimleri tanıma", "Hava olayları ilişkisi"],
    baseXp: 27,
    baseCoins: 12,
    component: () => import("./mevsim-eslestirme/Game"),
    tags: ["new"],
  },
  // ── Müzik (music) — yeni oyunlar ──
  {
    id: "nota-avi",
    name: "Nota Avı",
    icon: "🎵",
    description: "Notayı dinle, adını bul! Do, Re, Mi, Fa, Sol, La, Si.",
    tagline: "Notayı yakala!",
    color: "purple",
    subject: "music",
    difficulty: "easy",
    outcomes: ["Nota tanıma", "Müzik dinleme ve söyleme"],
    baseXp: 28,
    baseCoins: 13,
    component: () => import("./nota-avi/Game"),
    tags: ["new"],
  },
  {
    id: "sarki-dizisi",
    name: "Şarkı Dizisi",
    icon: "🎶",
    description: "Melodiyi dinle, notaları doğru sırayla çal. Hafıza + ritim!",
    tagline: "Melodiyi takip et!",
    color: "purple",
    subject: "music",
    difficulty: "medium",
    outcomes: ["Ritim ve melodi takibi", "Nota dizisi hatırlama"],
    baseXp: 32,
    baseCoins: 15,
    component: () => import("./sarki-dizisi/Game"),
    tags: ["new"],
  },
  // ── Beden Eğitimi (pe) — yeni oyunlar ──
  {
    id: "kosu-yarisi",
    name: "Koşu Yarışı",
    icon: "🏃",
    description: "Geri sayım, sonra hızlıca dokun! Her dokunuş bir adım.",
    tagline: "Hızlı ol, çok adım at!",
    color: "orange",
    subject: "pe",
    difficulty: "easy",
    outcomes: ["Tepki süresi", "Parmak koordinasyonu"],
    baseXp: 26,
    baseCoins: 12,
    component: () => import("./kosu-yarisi/Game"),
    tags: ["new"],
  },
  {
    id: "hareket-taklit",
    name: "Hareket Taklit",
    icon: "🤸",
    description: "Hareket kartlarını yap: zıpla, esne, dans et! Ekrandan kalk.",
    tagline: "Hareket et, eğlen!",
    color: "orange",
    subject: "pe",
    difficulty: "easy",
    outcomes: ["Denge ve esneklik", "Beden farkındalığı"],
    baseXp: 24,
    baseCoins: 11,
    component: () => import("./hareket-taklit/Game"),
    tags: ["new"],
  },
  // ── Yeni oyun eklerken yukarıdaki bloklardan birini kopyala, düzenle ──
  //   1. src/games/<id>/Game.tsx oluştur (GameProps ile)
  //   2. Aşağıdaki config'i ekle: component: () => import("./<id>/Game")
  //   3. Otomatik olarak /games + /oyun sayfasında görünür + XP verir
]

// ────────────────────────────────────────────────────────────
//  SORGULAMA YARDIMCILARI
// ────────────────────────────────────────────────────────────

/** ID ile tek oyun bul */
export function getGame(id: string): GameConfig | undefined {
  return games.find((g) => g.id === id)
}

/** Tüm oyunlar */
export function getAllGames(): GameConfig[] {
  return games
}

/** Ders bazında filtrele */
export function getGamesBySubject(subject: Subject): GameConfig[] {
  return games.filter((g) => g.subject === subject)
}

/** Etiket bazında (popular/new/hot) */
export function getGamesByTag(tag: "new" | "popular" | "hot"): GameConfig[] {
  return games.filter((g) => g.tags?.includes(tag))
}

/** Ders → insan-okunabilir Türkçe etiket */
export const subjectLabels: Record<Subject, string> = {
  math: "Matematik",
  turkish: "Türkçe",
  science: "Fen Bilgisi",
  social: "Sosyal Bilgiler",
  art: "Görsel Sanatlar",
  music: "Müzik",
  pe: "Beden Eğitimi",
  general: "Genel",
}

/** Renk → CSS sınıfı (kart vurgusu) */
export const colorClasses: Record<string, string> = {
  pink: "from-pink-500 to-rose-500",
  cyan: "from-cyan-400 to-blue-500",
  gold: "from-amber-400 to-orange-500",
  purple: "from-purple-500 to-fuchsia-500",
  green: "from-emerald-400 to-teal-500",
  orange: "from-orange-400 to-red-500",
  red: "from-red-500 to-rose-600",
}

// ────────────────────────────────────────────────────────────
//  SKOR HESAPLAMA (XP/coin → API'ye gitmeden önizleme)
// ────────────────────────────────────────────────────────────

/**
 * GameResult'tan XP ödülü hesapla. Backend'de de aynı formül olmalı.
 *  - Temel XP + doğruluk bonusu + hız bonusu + kusursuz bonusu
 */
export function calculateReward(
  config: GameConfig,
  result: GameResult
): { xp: number; coins: number } {
  const accuracy = result.total > 0 ? result.correct / result.total : 0
  const accuracyBonus = Math.round(config.baseXp * accuracy * 0.5)
  const speedBonus = result.durationSec < 30 ? 10 : result.durationSec < 60 ? 5 : 0
  const perfectBonus = result.perfect ? 15 : 0

  const xp = config.baseXp + accuracyBonus + speedBonus + perfectBonus
  const coins = Math.round((config.baseCoins ?? 10) * (0.5 + accuracy * 0.5))

  return { xp, coins }
}

// ────────────────────────────────────────────────────────────
//  API GÖNDERİMİ (Faz 1 backend hazır olunca canlanır)
// ────────────────────────────────────────────────────────────

/**
 * Oyun sonucunu backend'e gönder → XP/jeton/rozet kazan.
 * Faz 1'deki POST /api/game/session endpoint'ine gider.
 * Backend yoksa sessizce başarısız olur (geliştirme güvenliği).
 */
export async function submitGameResult(
  result: GameResult
): Promise<GameSessionResponse | null> {
  try {
    const res = await fetch("/api/game/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result),
    })
    if (!res.ok) return null
    return (await res.json()) as GameSessionResponse
  } catch {
    // Backend henüz yoksa sessizce null dön (geliştirme modu)
    return null
  }
}

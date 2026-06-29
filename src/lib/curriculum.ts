import type { Subject } from "@/types/game"
import { getAllGames } from "@/games/registry"

/**
 * MEB 2. Sınıf Müfredat Kazanımları — Faz 4.
 *
 * Oyunları öğrenme alanlarına ve kazanımlara mapler. Veli raporu "çocuğum ne
 * öğrendi" ve öğretmen "kazanıma ödev at" akışlarında kullanılır.
 *
 * Not: Bu, müfredatın sadeleştirilmiş bir özetidir. Resmi MEB öğretim
 * programından alınan kazanım numaraları/karşılıkları ürüne entegre edilebilir.
 */

export interface LearningArea {
  id: string
  subject: Subject
  title: string
  icon: string
  /** Bu kazanımı geliştiren oyun id'leri */
  gameIds: string[]
  description: string
}

export const CURRICULUM: LearningArea[] = [
  {
    id: "mat-toplama",
    subject: "math",
    title: "Doğal Sayılarda Toplama",
    icon: "➕",
    gameIds: ["hizli-toplayici", "sayi-bulmaca"],
    description: "Zihinden toplama, eldesiz/eldeli toplama işlemi.",
  },
  {
    id: "mat-cikarma",
    subject: "math",
    title: "Doğal Sayılarda Çıkarma",
    icon: "➖",
    gameIds: ["sayi-bulmaca"],
    description: "Çıkarma işlemi, işlemler arası ilişki.",
  },
  {
    id: "mat-carpim",
    subject: "math",
    title: "Çarpma İşlemi",
    icon: "✖️",
    gameIds: ["carpim-yildizlari"],
    description: "Çarpım tablosu, çarpma kavramı.",
  },
  {
    id: "mat-saat",
    subject: "math",
    title: "Saatleri Okuma",
    icon: "🕐",
    gameIds: ["saat-okuma"],
    description: "Analog saati okuma, tam saat ve çeyrekler.",
  },
  {
    id: "trk-heceleme",
    subject: "turkish",
    title: "Heceleme ve Kelime Oluşturma",
    icon: "🔤",
    gameIds: ["hece-avi"],
    description: "Kelimeyi hecelerine ayırma, doğru sırada yazma.",
  },
  {
    id: "trk-hazine",
    subject: "turkish",
    title: "Kelime Hazinesi",
    icon: "🃏",
    gameIds: ["kelime-hafizasi"],
    description: "Temel kelime dağarcığı, görsel-kelime eşleştirme.",
  },
  {
    id: "fen-canlilar",
    subject: "science",
    title: "Canlılar Dünyası",
    icon: "🐾",
    gameIds: ["canlilar-siniflandirma"],
    description: "Canlıları gruplara ayırma (memeli/kuş/balık...).",
  },
  {
    id: "hb-trafik",
    subject: "science",
    title: "Trafik ve Güvenlik",
    icon: "🚦",
    gameIds: ["trafik-dedektifi"],
    description: "Trafik işaretlerini tanıma, yol güvenliği.",
  },
  {
    id: "hb-beslenme",
    subject: "science",
    title: "Sağlıklı Beslenme",
    icon: "🍽️",
    gameIds: ["saglikli-tabak"],
    description: "Yiyecek gruplarını ayırt etme, sağlıklı seçim.",
  },
  {
    id: "hb-mevsimler",
    subject: "science",
    title: "Mevsimler ve Doğa",
    icon: "🌦️",
    gameIds: ["mevsim-eslestirme"],
    description: "Mevsimleri tanıma, hava olayları ilişkisi.",
  },
  {
    id: "muzik-nota",
    subject: "music",
    title: "Nota Tanıma",
    icon: "🎵",
    gameIds: ["nota-avi"],
    description: "Temel notaları tanıma (Do, Re, Mi...).",
  },
  {
    id: "muzik-ritim",
    subject: "music",
    title: "Ritim ve Melodi",
    icon: "🎶",
    gameIds: ["sarki-dizisi"],
    description: "Melodi takibi, nota dizisi hatırlama.",
  },
  {
    id: "pe-tepki",
    subject: "pe",
    title: "Tepki ve Koordinasyon",
    icon: "🏃",
    gameIds: ["kosu-yarisi"],
    description: "Tepki süresi, parmak koordinasyonu.",
  },
  {
    id: "pe-denge",
    subject: "pe",
    title: "Denge ve Esneklik",
    icon: "🤸",
    gameIds: ["hareket-taklit"],
    description: "Denge, esneklik, beden farkındalığı.",
  },
]

/** Bir oyun hangi kazanım(lar)a hizmet eder? */
export function getAreasForGame(gameId: string): LearningArea[] {
  return CURRICULUM.filter((a) => a.gameIds.includes(gameId))
}

/** Bir dersin tüm kazanım alanları */
export function getAreasBySubject(subject: Subject): LearningArea[] {
  return CURRICULUM.filter((a) => a.subject === subject)
}

/** Bir kazanım alanındaki tüm oyunlar dolu mu (eksik oyun var mı)? */
export function getCoverage() {
  const games = getAllGames()
  const covered = new Set<string>()
  for (const area of CURRICULUM) area.gameIds.forEach((g) => covered.add(g))
  return {
    totalGames: games.length,
    coveredGames: covered.size,
    uncovered: games.filter((g) => !covered.has(g.id)).map((g) => g.name),
  }
}

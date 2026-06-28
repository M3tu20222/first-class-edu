/**
 * 2. Sınıf 2025-2026 Yıllık Planlar — Tema Dağılımı.
 *
 * Kaynak: `curriculum-md/` içindeki MEB yıllık plan dosyaları. Her dersin
 * "tema dağılımı tablosu"ndan alınan özet: tema adı + başlangıç/bitiş + süre.
 * Haftalık detaylar (kazanımlar, ölçme-değerlendirme) kapsam dışı.
 *
 * Veri akışı: `scripts/seed-annual-plans.mjs` bu sabitleri DB'ye seed'ler
 * (`annualPlans` koleksiyonu, tek doc). Sayfa `getAnnualPlans()` ile DB'den
 * okur; DB boşsa bu sabite fallback eder (geliştirme güvenliği).
 * Admin `/yillik-planlar` sayfasında edit moduyla DB'yi günceller.
 *
 * Oyun eşleştirme: `subject` alanı oyun registry'sindeki Subject ile eşleşir
 * (turkce→turkish, matematik→math, hayat-bilgisi→science [frontend "Hayat
 * Bilgisi"], beden/müzik/serbest→general). Böylece aktif temanın dersine
 * uygun oyunlar önerilebilir.
 */

import type { Subject } from "@/types/game"

export interface PlanTheme {
  /** Tema sıra numarası veya "PEKİŞTİRME", "YIL SONU" gibi etiket */
  order: number | string
  title: string
  startDate: string
  endDate: string
  /** Ders saati sayısı (string — bazı planlar "40 ders saati" biçiminde) */
  hours: string
  /** Opsiyonel not — okul temelli planlama, hatırlatma/pekiştirme vb. */
  note?: string
}

export interface SubjectPlan {
  id: string
  name: string
  icon: string
  /** colorClasses anahtarı (dersler sayfasıyla uyumlu) */
  color: "blue" | "green" | "purple" | "orange" | "pink" | "red" | "indigo" | "cyan" | "yellow" | "teal"
  weeklyHours: number
  /** Oyun registry'sindeki Subject ile eşleşir — oyun önerisi için. */
  subject: Subject
  themes: PlanTheme[]
}

export const ANNUAL_PLANS: SubjectPlan[] = [
  {
    id: "turkce",
    name: "Türkçe",
    icon: "📖",
    color: "red",
    weeklyHours: 12,
    subject: "turkish",
    themes: [
      { order: 0, title: "Hatırlatma Haftası", startDate: "8 Eylül 2025", endDate: "12 Eylül 2025", hours: "10" },
      { order: 1, title: "Değerlerimizle Varız", startDate: "15 Eylül 2025", endDate: "10 Ekim 2025", hours: "40" },
      { order: 2, title: "Atatürk ve Çocuk", startDate: "13 Ekim 2025", endDate: "7 Kasım 2025", hours: "38", note: "Okul Temelli Planlama: Kitap Kahramanım Konuşuyor" },
      { order: 3, title: "Doğada Neler Oluyor", startDate: "17 Kasım 2025", endDate: "12 Aralık 2025", hours: "40" },
      { order: 4, title: "Okuma Serüvenimiz", startDate: "15 Aralık 2025", endDate: "9 Ocak 2026", hours: "38", note: "Okul Temelli Planlama: Haber Sunucusuyum" },
      { order: "P", title: "Pekiştirme Haftası", startDate: "12 Ocak 2026", endDate: "16 Ocak 2026", hours: "10" },
      { order: 0, title: "Hatırlatma Haftası", startDate: "2 Şubat 2026", endDate: "6 Şubat 2026", hours: "10" },
      { order: 5, title: "Yeteneklerimizi Tanıyoruz", startDate: "9 Şubat 2026", endDate: "6 Mart 2026", hours: "40" },
      { order: 6, title: "Mucit Çocuk", startDate: "9 Mart 2026", endDate: "10 Nisan 2026", hours: "40", note: "Okul Temelli Planlama: Atasözü ve Deyim Panosu" },
      { order: 7, title: "Kültür Hazinemiz", startDate: "13 Nisan 2026", endDate: "8 Mayıs 2026", hours: "36" },
      { order: 8, title: "Haklarımızı Biliyoruz", startDate: "11 Mayıs 2026", endDate: "12 Haziran 2026", hours: "38", note: "Okul Temelli Planlama: Benim Gazetem" },
      { order: "P", title: "Pekiştirme Haftası", startDate: "15 Haziran 2026", endDate: "19 Haziran 2026", hours: "10" },
      { order: "Y", title: "Yıl Sonu Faaliyet Haftası", startDate: "22 Haziran 2026", endDate: "26 Haziran 2026", hours: "10" },
    ],
  },
  {
    id: "matematik",
    name: "Matematik",
    icon: "🔢",
    color: "blue",
    weeklyHours: 5,
    subject: "math",
    themes: [
      { order: 1, title: "Nesnelerin Geometrisi-1", startDate: "8 Eylül 2025", endDate: "10 Ekim 2025", hours: "25" },
      { order: 2, title: "Sayılar ve Nicelikler-1", startDate: "13 Ekim 2025", endDate: "17 Aralık 2025", hours: "42" },
      { order: 3, title: "İşlemlerden Cebirsel Düşünmeye", startDate: "18 Aralık 2025", endDate: "27 Mart 2026", hours: "56" },
      { order: 4, title: "Sayılar ve Nicelikler-2", startDate: "30 Mart 2026", endDate: "15 Mayıs 2026", hours: "33" },
      { order: 5, title: "Nesnelerin Geometrisi-2", startDate: "18 Mayıs 2026", endDate: "5 Haziran 2026", hours: "11" },
      { order: 6, title: "Veriye Dayalı Araştırma", startDate: "8 Haziran 2026", endDate: "19 Haziran 2026", hours: "10" },
      { order: "Y", title: "Yıl Sonu Faaliyetleri", startDate: "22 Haziran 2026", endDate: "26 Haziran 2026", hours: "5", note: "Okul Temelli Planlama etkinlikleri 8, 16, 25 ve 35. haftalarda (ikişer ders saati) yapılır" },
    ],
  },
  {
    id: "hayat-bilgisi",
    name: "Hayat Bilgisi",
    icon: "🌍",
    color: "green",
    weeklyHours: 6,
    // Frontend'de "Hayat Bilgisi"; oyun eşleştirme için science (canlılar oyunu)
    subject: "science",
    themes: [
      { order: 1, title: "Ben ve Okulum", startDate: "8 Eylül 2025", endDate: "17 Ekim 2025", hours: "24" },
      { order: 2, title: "Sağlığım ve Güvenliğim", startDate: "20 Ekim 2025", endDate: "9 Aralık 2025", hours: "26" },
      { order: 3, title: "Ailem ve Toplum", startDate: "10 Aralık 2025", endDate: "9 Ocak 2026", hours: "20" },
      { order: 4, title: "Yaşadığım Yer ve Ülkem", startDate: "12 Ocak 2026", endDate: "13 Mart 2026", hours: "28" },
      { order: 5, title: "Doğa ve Çevre", startDate: "23 Mart 2026", endDate: "8 Mayıs 2026", hours: "28" },
      { order: 6, title: "Bilim, Teknoloji ve Sanat", startDate: "11 Mayıs 2026", endDate: "19 Haziran 2026", hours: "20" },
      { order: "Y", title: "Yıl Sonu Faaliyetleri", startDate: "22 Haziran 2026", endDate: "26 Haziran 2026", hours: "5" },
    ],
  },
  {
    id: "beden-egitimi",
    name: "Beden Eğitimi ve Oyun",
    icon: "⚽",
    color: "orange",
    weeklyHours: 5,
    // Henüz beden oyunu yok; general → "yakında" mesajı
    subject: "general",
    themes: [
      { order: 1, title: "Hareketimi Geliştiriyorum", startDate: "8 Eylül 2025", endDate: "12 Aralık 2025", hours: "63", note: "Temel hareket becerileri, oyunlarda grupla hareket" },
      { order: 2, title: "Oyun Kurallarını Uyguluyorum", startDate: "15 Aralık 2025", endDate: "6 Şubat 2026", hours: "24", note: "Oyunlarda hareket kavramları, kurallar, taktik ve strateji" },
      { order: 3, title: "Ritimle Hareket Ediyorum", startDate: "9 Şubat 2026", endDate: "3 Nisan 2026", hours: "35" },
      { order: 4, title: "Sağlığım İçin Fiziksel Aktiviteye Katılıyorum", startDate: "6 Nisan 2026", endDate: "5 Haziran 2026", hours: "48" },
      { order: "Y", title: "Yıl Sonu Faaliyet Haftası", startDate: "8 Haziran 2026", endDate: "26 Haziran 2026", hours: "5" },
    ],
  },
  {
    id: "gorsel-sanatlar",
    name: "Görsel Sanatlar",
    icon: "🎨",
    color: "purple",
    weeklyHours: 1,
    subject: "art",
    themes: [
      { order: 1, title: "Görsel İletişim ve Biçimlendirme", startDate: "8 Eylül 2025", endDate: "21 Kasım 2025", hours: "22" },
      { order: 2, title: "Kültürel Miras", startDate: "24 Kasım 2025", endDate: "26 Aralık 2025", hours: "10" },
      { order: 3, title: "Sanat Eleştirisi ve Estetik", startDate: "29 Aralık 2025", endDate: "9 Ocak 2026", hours: "4" },
      { order: 1, title: "Görsel İletişim ve Biçimlendirme (devam)", startDate: "12 Ocak 2026", endDate: "10 Nisan 2026", hours: "—" },
      { order: 2, title: "Kültürel Miras (devam)", startDate: "13 Nisan 2026", endDate: "15 Mayıs 2026", hours: "—" },
      { order: 3, title: "Sanat Eleştirisi ve Estetik (devam)", startDate: "18 Mayıs 2026", endDate: "22 Mayıs 2026", hours: "—" },
      { order: 1, title: "Görsel İletişim ve Biçimlendirme (bitiş)", startDate: "1 Haziran 2026", endDate: "19 Haziran 2026", hours: "—" },
    ],
  },
  {
    id: "muzik",
    name: "Müzik",
    icon: "🎵",
    color: "pink",
    weeklyHours: 1,
    // Henüz müzik oyunu yok; general → "yakında" mesajı
    subject: "general",
    themes: [
      { order: 1, title: "İstiklal Marşı, Ses ve Nefes Çalışmaları, Ortama Uygun Müzik, Çalgıları Tanıyalım", startDate: "8 Eylül 2025", endDate: "5 Aralık 2025", hours: "12" },
      { order: 2, title: "Ritim Tutalım, Hız ve Gürlük, Müzik Türleri", startDate: "8 Aralık 2025", endDate: "6 Şubat 2026", hours: "7" },
      { order: 3, title: "Birlikte Söyleyelim, Oyun Müzikleri, Kısa ve Uzun Süreli Heceler, İnce ve Kalın Ses", startDate: "9 Şubat 2026", endDate: "22 Mayıs 2026", hours: "14" },
      { order: 4, title: "Belirli Gün ve Haftalar, Çevremizde Müzik, Öykü Canlandıralım", startDate: "1 Haziran 2026", endDate: "19 Haziran 2026", hours: "3" },
    ],
  },
  {
    id: "serbest-etkinlikler",
    name: "Serbest Etkinlikler",
    icon: "🎭",
    color: "cyan",
    weeklyHours: 2,
    subject: "general",
    themes: [
      {
        order: "★",
        title: "Masal ve Geleneksel Oyun Saati",
        startDate: "8 Eylül 2025",
        endDate: "26 Haziran 2026",
        hours: "Tüm yıl",
        note: "2. sınıflarda haftada 1 ders saati masal ve geleneksel oyun saati olarak değerlendirilir. Drama, doğaçlama, masal dinleme, geleneksel çocuk oyunları ve kültürel etkinlikler yıl boyunca işlenir.",
      },
    ],
  },
]

/** Toplam haftalık ders saati (tüm dersler) */
export function getTotalWeeklyHours(): number {
  return ANNUAL_PLANS.reduce((sum, s) => sum + s.weeklyHours, 0)
}

/**
 * Türkçe tarih ("8 Eylül 2025") → Date. Dönüştüremezse null.
 * Sadece tema durumu rozeti için kullanılır.
 */
export function parseTrDate(tr: string): Date | null {
  const aylar: Record<string, number> = {
    ocak: 0, şubat: 1, mart: 2, nisan: 3, mayıs: 4,
    haziran: 5, temmuz: 6, ağustos: 7, eylül: 8, ekim: 9, kasım: 10, aralık: 11,
  }
  // "8 Eylül 2025" → ["8", "Eylül", "2025"]
  const parts = tr.trim().split(/\s+/)
  if (parts.length !== 3) return null
  const gun = parseInt(parts[0], 10)
  const ay = aylar[parts[1].toLocaleLowerCase("tr")]
  const yil = parseInt(parts[2], 10)
  if (Number.isNaN(gun) || ay === undefined || Number.isNaN(yil)) return null
  return new Date(yil, ay, gun)
}

export type ThemeStatus = "done" | "active" | "upcoming"

export function getThemeStatus(theme: PlanTheme, now: Date = new Date()): ThemeStatus {
  const start = parseTrDate(theme.startDate)
  const end = parseTrDate(theme.endDate)
  if (!start || !end) return "upcoming"
  // bitiş gününü gün sonuna al
  end.setHours(23, 59, 59, 999)
  if (now < start) return "upcoming"
  if (now > end) return "done"
  return "active"
}

/**
 * Bir dersin şu an işlenen teması. Yoksa (tatil/boşluk) null.
 * Haftalık nav bandı için: "Bu hafta: Matematik → Sayılar ve Nicelikler".
 */
export function getCurrentTheme(
  subject: SubjectPlan,
  now: Date = new Date()
): PlanTheme | null {
  return subject.themes.find((t) => getThemeStatus(t, now) === "active") ?? null
}

/**
 * Bir dersin "en yakın" teması — öğretmenin tatilde ziyaret ettiği durumlar için.
 * Öncelik: (1) şu an aktif tema, (2) en son biten tema (geçmiş en yakın),
 * (3) en yakın yaklaşan tema (gelecek ilk). Hiçbiri yoksa null.
 *
 * Mantık: tatilde geriye dönüp "en son ne işledik" göstermek, ileriye "sıradaki"
 * göstermekten daha kullanışlı (öğretmen tekrar için geri döner).
 */
export function getNearestTheme(
  subject: SubjectPlan,
  now: Date = new Date()
): PlanTheme | null {
  const active = getCurrentTheme(subject, now)
  if (active) return active

  // Tarihli temaları sırala (parse edilebilenler)
  const dated = subject.themes
    .map((t) => ({ t, start: parseTrDate(t.startDate), end: parseTrDate(t.endDate) }))
    .filter((x): x is { t: PlanTheme; start: Date; end: Date } => !!x.start && !!x.end)

  // En son biten (now > end) — en büyük end, now'dan küçük
  const lastDone = dated
    .filter((x) => x.end < now)
    .sort((a, b) => b.end.getTime() - a.end.getTime())[0]
  if (lastDone) return lastDone.t

  // En yakın yaklaşan (now < start) — en küçük start, now'dan büyük
  const nextUpcoming = dated
    .filter((x) => x.start > now)
    .sort((a, b) => a.start.getTime() - b.start.getTime())[0]
  if (nextUpcoming) return nextUpcoming.t

  return null
}

/**
 * Şu an aktif temaya sahip tüm dersler (haftalık nav için, çoklu ders gösterimi).
 */
export function getActiveThemesBySubject(now: Date = new Date()): {
  subject: SubjectPlan
  theme: PlanTheme
}[] {
  return ANNUAL_PLANS.flatMap((subject) => {
    const theme = getCurrentTheme(subject, now)
    return theme ? [{ subject, theme }] : []
  })
}

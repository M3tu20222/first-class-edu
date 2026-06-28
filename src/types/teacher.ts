/**
 * Öğretmen / Sınıf tipleri — Faz 4.
 *
 * Koleksiyonlar:
 *   - schoolClasses  → öğretmenin sınıfları (üye çocuk id'leriyle)
 *   - assignments    → sınıfa atanan oyun ödevleri
 *
 * Üyelik: bir childProfile, sınıfın memberChildIds dizisine eklenir
 * (veli, sınıf koduyla çocuğunu bağlar).
 */

/** Sınıf */
export interface SchoolClass {
  _id?: string
  teacherId: string // → users._id (TEACHER rolü)
  name: string // "2-A"
  code: string // 6 haneli katılım kodu
  memberChildIds: string[] // → childProfiles._id
  createdAt?: Date
  updatedAt?: Date
}

/** Ödev — sınıfa atanan oyun */
export interface Assignment {
  _id?: string
  classId: string // → schoolClasses._id
  teacherId: string
  gameId: string // "carpim-yildizlari"
  title: string
  targetCount: number // "3 kez oyna"
  dueDate?: string // opsiyonel "YYYY-MM-DD"
  createdAt?: Date
}

/** Sınıf raporunda üye başına özet */
export interface ClassMemberReport {
  childId: string
  name: string
  avatar: string
  // Oyunlaştırma durumu (childProfiles'tan)
  level: number
  xp: number
  streak: number // gün serisi
  // Performans (gameSessions'tan toplanır)
  totalGames: number
  totalCorrect: number
  totalQuestions: number
  accuracy: number // 0-1
  lastPlayedAt?: Date
  /** Son oynamadan bu yana geçen tam gün (null = hiç oynamadı) — UI etiketi için */
  daysSinceActive: number | null
  /** Öğretmen için "kim geride?" sinyali (pasiflik / düşük doğruluk) */
  atRisk: boolean
  riskReason?: string
  /** Ödev bazında tamamlanma (assignmentId → kaç kez oynandı) */
  assignmentProgress: Record<string, number>
}

/** Sınıf raporu */
export interface ClassReport {
  class: SchoolClass
  members: ClassMemberReport[]
  assignments: (Assignment & {
    /** Sınıfta bu ödevi tamamlayan üye sayısı */
    completedCount: number
  })[]
}

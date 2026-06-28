import { ObjectId } from "mongodb"
import { getDb } from "@/lib/mongodb"
import { calculateLevel } from "@/lib/utils"
import { getGame, calculateReward } from "@/games/registry"
import { checkBadges } from "@/lib/badges"
import { updateQuestProgress } from "@/lib/quests"
import { bumpScreenTime } from "@/lib/screentime"
import type {
  ChildProfile,
  ChildStats,
  CreateChildInput,
  GameSession,
  Streak,
} from "@/types/child"
import type { GameResult } from "@/types/game"

// ────────────────────────────────────────────────────────────
//  ID stratejisi
// ────────────────────────────────────────────────────────────
//  - MongoDB _id her zaman ObjectId (sorgularda toObjectId ile).
//  - Tüm foreign-key referansları (parentId, childProfileId) PLAIN STRING
//    olarak saklanır (session.user.id zaten string). Böylece string eşitliği
//    ile sorgulanır, ObjectId dönüşüm karmaşası yok.
//  - İstemciye dönerken _id serialize() ile string'e çevrilir.
// ────────────────────────────────────────────────────────────

const CHILD_COLL = "childProfiles"
const SESSION_COLL = "gameSessions"

function toObjectId(id: string): ObjectId {
  return new ObjectId(id)
}

/** _id bazlı sorgu için (ObjectId gerçek, tip string'e uyarlanmış) */
function byId(id: string) {
  return { _id: toObjectId(id) } as unknown as Pick<ChildProfile, "_id">
}

/** İstemciye döndürmeden önce _id'yi string'e çevir */
function serialize<T extends { _id?: unknown }>(doc: T | null): (T & { _id: string }) | null {
  if (!doc) return null
  return { ...doc, _id: String(doc._id) } as T & { _id: string }
}

function serializeAll<T extends { _id?: unknown }>(docs: T[]): (T & { _id: string })[] {
  return docs.map((d) => ({ ...d, _id: String(d._id) }) as T & { _id: string })
}

// ────────────────────────────────────────────────────────────
//  Seri (streak) yardımcıları
// ────────────────────────────────────────────────────────────

/** Bugünün "YYYY-MM-DD" değeri (yerel gün) */
function todayStr(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`
}

function yesterdayStr(d = new Date()): string {
  return todayStr(new Date(d.getTime() - 24 * 60 * 60 * 1000))
}

/** Bir oyun oynandığında seriyi güncelle */
function bumpStreak(streak: Streak | undefined, now = new Date()): Streak {
  const current = streak ?? { count: 0, lastActiveDate: null }
  const today = todayStr(now)
  if (current.lastActiveDate === today) return current // bugün zaten oynadı
  const count = current.lastActiveDate === yesterdayStr(now) ? current.count + 1 : 1
  return { count, lastActiveDate: today }
}

function emptyStats(): ChildStats {
  return {
    totalGames: 0,
    totalXp: 0,
    totalCoins: 0,
    totalCorrect: 0,
    totalQuestions: 0,
    accuracy: 0,
    bestScore: 0,
    bySubject: {},
    byGame: {},
    recentSessions: [],
  }
}

// ────────────────────────────────────────────────────────────
//  Çocuk profili CRUD (veli sahipliği ile)
// ────────────────────────────────────────────────────────────

/** Veliye ait tüm çocuk profilleri */
export async function getChildrenOfParent(parentId: string): Promise<ChildProfile[]> {
  const db = await getDb()
  const docs = await db
    .collection<ChildProfile>(CHILD_COLL)
    .find({ parentId })
    .sort({ createdAt: 1 })
    .toArray()
  return serializeAll(docs)
}

/** Belirli bir çocuk (yalnızca veliye aitse) */
export async function getChildForParent(
  parentId: string,
  childId: string
): Promise<ChildProfile | null> {
  const db = await getDb()
  const doc = await db.collection<ChildProfile>(CHILD_COLL).findOne({
    ...byId(childId),
    parentId,
  })
  return serialize(doc)
}

/** Yeni çocuk profili oluştur */
export async function createChildProfile(
  parentId: string,
  input: CreateChildInput
): Promise<ChildProfile> {
  const db = await getDb()
  const now = new Date()
  const doc: ChildProfile = {
    parentId,
    name: input.name.trim(),
    avatar: input.avatar,
    grade: input.grade || 2,
    xp: 0,
    level: 1,
    coins: 0,
    streak: { count: 0, lastActiveDate: null },
    badgeIds: [],
    createdAt: now,
    updatedAt: now,
  }
  const res = await db.collection<ChildProfile>(CHILD_COLL).insertOne(doc)
  return { ...doc, _id: res.insertedId.toString() }
}

/** Çocuğu (ve oturumlarını) sil */
export async function removeChild(parentId: string, childId: string): Promise<void> {
  const db = await getDb()
  await db.collection(SESSION_COLL).deleteMany({ childProfileId: childId })
  await db.collection<ChildProfile>(CHILD_COLL).deleteOne({
    ...byId(childId),
    parentId,
  })
}

// ────────────────────────────────────────────────────────────
//  Oyun oturumu → ödül + güncelleme (tam döngünün kalbi)
// ────────────────────────────────────────────────────────────

export interface RecordResult {
  child: ChildProfile
  session: GameSession
  xpEarned: number
  coinsEarned: number
  leveledUp: boolean
  newBadges: string[]
}

/**
 * Bir oyun sonucunu kaydet:
 *  1. Oyunu registry'den doğrula, ödülü hesapla (TEK formül — registry ile ortak)
 *  2. Çocuğun xp/coins/level/streak'ini güncelle
 *  3. gameSessions'a TAM kayıt düş (istatistik kaynağı)
 *  4. Güncel durumu döndür
 */
export async function recordGameSession(
  parentId: string,
  childId: string,
  result: GameResult
): Promise<RecordResult | null> {
  const config = getGame(result.gameId)
  if (!config) return null // bilinmeyen oyun

  const child = await getChildForParent(parentId, childId)
  if (!child) return null // sahiplik yok

  // Ödül (registry ile AYNI formül)
  const reward = calculateReward(config, result)

  const now = new Date()
  const newXp = (child.xp ?? 0) + reward.xp
  const newLevel = calculateLevel(newXp)
  const newCoins = (child.coins ?? 0) + reward.coins
  const newStreak = bumpStreak(child.streak)

  // Tam istatistik kaydı
  const session: GameSession = {
    childProfileId: childId,
    parentId,
    gameId: result.gameId,
    subject: config.subject,
    score: result.score,
    correct: result.correct,
    total: result.total,
    durationSec: result.durationSec,
    perfect: !!result.perfect,
    xpEarned: reward.xp,
    coinsEarned: reward.coins,
    meta: result.meta,
    playedAt: now,
  }
  const db = await getDb()
  const ins = await db.collection<GameSession>(SESSION_COLL).insertOne(session)

  // Çocuk durumunu güncelle
  await db
    .collection<ChildProfile>(CHILD_COLL)
    .updateOne(byId(childId), {
      $set: {
        xp: newXp,
        level: newLevel,
        coins: newCoins,
        streak: newStreak,
        updatedAt: now,
      },
    })

  // Rozet kontrolü — bu oturum dahil toplam oyun sayısıyla
  const totalGames = await db
    .collection(SESSION_COLL)
    .countDocuments({ childProfileId: childId })
  const newBadges = checkBadges({
    child: { ...child, xp: newXp, level: newLevel, coins: newCoins, streak: newStreak },
    session,
    totalGames,
  })
  let finalBadgeIds = child.badgeIds ?? []
  if (newBadges.length > 0) {
    await db
      .collection<ChildProfile>(CHILD_COLL)
      .updateOne(byId(childId), { $addToSet: { badgeIds: { $each: newBadges } } })
    finalBadgeIds = [...finalBadgeIds, ...newBadges]
  }

  // Günlük görev ilerlemesi (Faz 3) + ekran süresi sayacı (Faz 4)
  await updateQuestProgress(childId, session)
  await bumpScreenTime(childId, result.durationSec)

  const updatedChild: ChildProfile = {
    ...child,
    xp: newXp,
    level: newLevel,
    coins: newCoins,
    streak: newStreak,
    badgeIds: finalBadgeIds,
    updatedAt: now,
  }

  return {
    child: updatedChild,
    session: { ...session, _id: ins.insertedId.toString() },
    xpEarned: reward.xp,
    coinsEarned: reward.coins,
    leveledUp: newLevel > (child.level ?? 1),
    newBadges,
  }
}

// ────────────────────────────────────────────────────────────
//  İstatistik toplama
// ────────────────────────────────────────────────────────────

/** Bir çocuğun toplu istatistikleri */
export async function getChildStats(childId: string): Promise<ChildStats> {
  const db = await getDb()
  const docs = await db
    .collection<GameSession>(SESSION_COLL)
    .find({ childProfileId: childId })
    .sort({ playedAt: -1 })
    .toArray()
  const sessions = serializeAll(docs)

  if (sessions.length === 0) return emptyStats()

  const stats = emptyStats()
  stats.totalGames = sessions.length
  stats.recentSessions = sessions.slice(0, 20)

  for (const s of sessions) {
    stats.totalXp += s.xpEarned ?? 0
    stats.totalCoins += s.coinsEarned ?? 0
    stats.totalCorrect += s.correct ?? 0
    stats.totalQuestions += s.total ?? 0
    stats.bestScore = Math.max(stats.bestScore, s.score ?? 0)

    stats.bySubject[s.subject] ??= { count: 0, xp: 0 }
    stats.bySubject[s.subject].count += 1
    stats.bySubject[s.subject].xp += s.xpEarned ?? 0

    stats.byGame[s.gameId] ??= { count: 0, bestScore: 0 }
    stats.byGame[s.gameId].count += 1
    stats.byGame[s.gameId].bestScore = Math.max(stats.byGame[s.gameId].bestScore, s.score ?? 0)
  }

  stats.accuracy = stats.totalQuestions > 0 ? stats.totalCorrect / stats.totalQuestions : 0
  return stats
}

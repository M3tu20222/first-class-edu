import { ObjectId } from "mongodb"
import { getDb } from "@/lib/mongodb"
import type { ChildProfile, ScreenTimeConfig } from "@/types/child"

/**
 * Ekran Süresi kontrolü — Faz 4.
 *
 * Veli, çocuğun günlük oyun süresine sınır koyabilir (childProfile.screenTime).
 * Her oyun oturumunda oynanan süre todaySec'e eklenir (gün değişince sıfırlanır).
 * Süre limitini aşarsa oyun kilitlenir → /oyun ekranı "Bugünlük bu kadar 🌟" gösterir.
 */

/** Bugünün "YYYY-MM-DD" değeri */
function todayStr(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`
}

/** _id bazlı sorgu (ObjectId gerçek, tip string'e uyarlanmış) — children.ts ile aynı desen */
function byId(id: string) {
  return { _id: new ObjectId(id) } as unknown as Pick<ChildProfile, "_id">
}

/**
 * Bir oyun oturumunun süresini çocuğun günlük sayacına ekle.
 * Gün değişmişse sayacı sıfırlar. recordGameSession çağırır.
 */
export async function bumpScreenTime(
  childId: string,
  durationSec: number
): Promise<void> {
  if (!durationSec || durationSec <= 0) return
  const db = await getDb()
  const child = await db
    .collection<ChildProfile>("childProfiles")
    .findOne(byId(childId))
  if (!child) return

  const today = todayStr()
  const st: ScreenTimeConfig = child.screenTime ?? {}
  const todaySec = st.todayDate === today ? (st.todaySec ?? 0) + durationSec : durationSec

  await db.collection("childProfiles").updateOne(
    { _id: new ObjectId(childId) },
    { $set: { "screenTime.todaySec": todaySec, "screenTime.todayDate": today } }
  )
}

/**
 * Çocuğun ekran süresi limitini aşmış mı?
 * Limit yoksa (dailyLimitMin falsy) her zaman false.
 */
export function isScreenTimeLocked(child: ChildProfile): {
  locked: boolean
  reason?: string
  usedSec?: number
  limitSec?: number
} {
  const st = child.screenTime
  if (!st?.dailyLimitMin) return { locked: false }
  const limitSec = st.dailyLimitMin * 60
  const today = todayStr()
  const usedSec = st.todayDate === today ? (st.todaySec ?? 0) : 0
  if (usedSec >= limitSec) {
    return { locked: true, reason: "Bugünlük süre doldu", usedSec, limitSec }
  }
  return { locked: false, usedSec, limitSec }
}

/** Veli ekran süresi ayarını günceller */
export async function setScreenTimeLimit(
  childId: string,
  parentId: string,
  dailyLimitMin: number
): Promise<boolean> {
  const db = await getDb()
  const res = await db.collection("childProfiles").updateOne(
    { _id: new ObjectId(childId), parentId },
    { $set: { "screenTime.dailyLimitMin": dailyLimitMin } }
  )
  return res.matchedCount > 0
}

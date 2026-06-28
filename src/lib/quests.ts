import { ObjectId } from "mongodb"
import { getDb } from "@/lib/mongodb"
import type { GameSession, QuestDef, DailyQuestState } from "@/types/child"

/**
 * Günlük Görev (Daily Quest) Motoru — Faz 3.
 *
 * Her gün her çocuk için 3 görev üretilir (tarih+çocuk seed'iyle deterministik,
 * yani gün içinde aynı 3 görev kalır). Görevler oyun oynadıkça ilerler,
 * tamamlandığında jeton ödülü verilir.
 *
 * İlerleme tipleri:
 *   - play_games      : her oturumda +1
 *   - correct_answers : her oturumda +session.correct
 *   - perfect_game    : kusursuz oturumda +1
 *   - try_new_game    : çocuğun önce hiç oynamadığı bir oyunu deneyince +1
 */

const COLL = "dailyQuests"

/** Görev havuzu (her gün 3 tanesi seçilir) */
export const QUEST_POOL: QuestDef[] = [
  { id: "play2", label: "2 oyun oyna", icon: "🎮", type: "play_games", goal: 2, rewardCoins: 20 },
  { id: "play3", label: "3 oyun oyna", icon: "🎯", type: "play_games", goal: 3, rewardCoins: 30 },
  { id: "correct10", label: "10 doğru cevap ver", icon: "✅", type: "correct_answers", goal: 10, rewardCoins: 25 },
  { id: "correct20", label: "20 doğru cevap ver", icon: "🌟", type: "correct_answers", goal: 20, rewardCoins: 40 },
  { id: "perfect1", label: "1 oyunu kusursuz bitir", icon: "💯", type: "perfect_game", goal: 1, rewardCoins: 35 },
  { id: "newgame1", label: "Yeni bir oyun dene", icon: "🆕", type: "try_new_game", goal: 1, rewardCoins: 25 },
]

export function getQuestDef(id: string): QuestDef | undefined {
  return QUEST_POOL.find((q) => q.id === id)
}

/** Bugünün "YYYY-MM-DD" değeri (yerel gün) */
export function todayStr(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`
}

/** Kararlı (date+childId) seed → 3 görev seç */
function pickDailyQuests(childId: string, date: string): QuestDef[] {
  const seed = hashStr(`${date}:${childId}`)
  const pool = [...QUEST_POOL]
  // seed'e göre 3 farklı görev seç (basit modüllo seçimi)
  const picked: QuestDef[] = []
  const used = new Set<number>()
  let s = seed
  while (picked.length < 3) {
    s = (s * 1103515245 + 12345) & 0x7fffffff
    const i = s % pool.length
    if (!used.has(i)) {
      used.add(i)
      picked.push(pool[i])
    }
  }
  return picked
}

function hashStr(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) & 0x7fffffff
  }
  return h
}

/**
 * Bugünün görev durumunu getir; yoksa üret.
 */
export async function getTodayQuests(
  childId: string,
  parentId: string
): Promise<DailyQuestState> {
  const db = await getDb()
  const date = todayStr()
  const existing = await db.collection<DailyQuestState>(COLL).findOne({
    childProfileId: childId,
    date,
  })
  if (existing) {
    return { ...existing, _id: String(existing._id) }
  }

  const defs = pickDailyQuests(childId, date)
  const state: DailyQuestState = {
    childProfileId: childId,
    parentId,
    date,
    quests: defs.map((d) => ({ defId: d.id, progress: 0, claimed: false })),
    createdAt: new Date(),
  }
  await db.collection<DailyQuestState>(COLL).insertOne(state)
  return { ...state, _id: undefined }
}

/**
 * Bir oyun oturumu sonrası görev ilerlemesini güncelle.
 * recordGameSession bunu çağırır.
 */
export async function updateQuestProgress(
  childId: string,
  session: GameSession
): Promise<void> {
  const db = await getDb()
  const date = todayStr()
  const state = await db.collection<DailyQuestState>(COLL).findOne({
    childProfileId: childId,
    date,
  })
  if (!state) return

  // try_new_game için: bugünden önce oynanmış distinct gameId'leri
  let priorGameIds: Set<string> | null = null
  const needsNewCheck = state.quests.some(
    (q) => q.defId === "newgame1" && !q.claimed
  )
  if (needsNewCheck) {
    // Bu oturumdan ÖNCE oynanmış distinct oyunlar (try_new_game için)
    const prior = await db
      .collection("gameSessions")
      .distinct("gameId", {
        childProfileId: childId,
        playedAt: { $lt: session.playedAt },
      })
    priorGameIds = new Set(prior as string[])
  }

  let changed = false
  for (const q of state.quests) {
    if (q.claimed) continue
    const def = getQuestDef(q.defId)
    if (!def) continue
    let inc = 0
    switch (def.type) {
      case "play_games":
        inc = 1
        break
      case "correct_answers":
        inc = session.correct ?? 0
        break
      case "perfect_game":
        inc = session.perfect ? 1 : 0
        break
      case "try_new_game":
        if (priorGameIds && !priorGameIds.has(session.gameId)) inc = 1
        break
    }
    if (inc > 0) {
      q.progress = Math.min(def.goal, q.progress + inc)
      changed = true
    }
  }

  if (changed) {
    await db.collection<DailyQuestState>(COLL).updateOne(
      { _id: state._id },
      { $set: { quests: state.quests } }
    )
  }
}

/**
 * Tamamlanmış bir görevin ödülünü talep et (jeton ver).
 * Sadece progress >= goal ve !claimed ise. Ödül coin miktarını döndürür.
 */
export async function claimQuest(
  childId: string,
  defId: string
): Promise<number | null> {
  const db = await getDb()
  const date = todayStr()
  const state = await db.collection<DailyQuestState>(COLL).findOne({
    childProfileId: childId,
    date,
  })
  if (!state) return null

  const q = state.quests.find((x) => x.defId === defId)
  const def = getQuestDef(defId)
  if (!q || !def || q.claimed || q.progress < def.goal) return null

  q.claimed = true
  await db.collection<DailyQuestState>(COLL).updateOne(
    { _id: state._id },
    { $set: { quests: state.quests } }
  )
  // Jetonu çocuğa yaz (childProfileId string → ObjectId ile _id sorgusu)
  await db.collection("childProfiles").updateOne(
    { _id: new ObjectId(state.childProfileId) },
    { $inc: { coins: def.rewardCoins } }
  )
  return def.rewardCoins
}

/** Yanıt tipi — UI'ın render etmek için kullandığı zenginleştirilmiş görev */
export interface QuestView {
  def: QuestDef
  progress: number
  claimed: boolean
  complete: boolean
}

export async function getTodayQuestViews(
  childId: string,
  parentId: string
): Promise<QuestView[]> {
  const state = await getTodayQuests(childId, parentId)
  return state.quests.map((q) => {
    const def = getQuestDef(q.defId)!
    return {
      def,
      progress: q.progress,
      claimed: q.claimed,
      complete: q.progress >= def.goal,
    }
  })
}

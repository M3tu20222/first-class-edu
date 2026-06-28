import { ObjectId } from "mongodb"
import { getDb } from "@/lib/mongodb"
import type { ShopItemDef } from "@/types/child"

/**
 * Dükkan (Shop) — Faz 3. Çocuğun jetonlarını harcayacağı yer.
 *
 * Item kategorileri:
 *   - avatar : çocuğun görsel avatarı (emoji). Kuşanıldığında child.avatar değişir.
 *   - theme  : kozmetik rozet/dekor (sadece envanster — görsel efekt Faz 6'ya bırakılabilir)
 *
 * Satın alma → child.coins düşer, child.ownedItems'e eklenir.
 */

const CHILD_COLL = "childProfiles"

/** Dükkan katalogu (statik) */
export const SHOP_ITEMS: ShopItemDef[] = [
  // Avatarlar (özel parıltılı)
  { id: "av-unicorn", name: "Tekboynuz", emoji: "🦄", category: "avatar", price: 60, rarity: "rare" },
  { id: "av-dragon", name: "Ejderha", emoji: "🐲", category: "avatar", price: 80, rarity: "epic" },
  { id: "av-dino", name: "Dinozor", emoji: "🦖", category: "avatar", price: 70, rarity: "rare" },
  { id: "av-alien", name: "Uzaylı", emoji: "👾", category: "avatar", price: 50, rarity: "common" },
  { id: "av-robot", name: "Robot", emoji: "🤖", category: "avatar", price: 55, rarity: "common" },
  { id: "av-panda", name: "Panda", emoji: "🐼", category: "avatar", price: 45, rarity: "common" },
  { id: "av-octopus", name: "Ahtapot", emoji: "🐙", category: "avatar", price: 40, rarity: "common" },
  { id: "av-flamingo", name: "Flamingo", emoji: "🦩", category: "avatar", price: 50, rarity: "common" },
  { id: "av-lion", name: "Aslan", emoji: "🦁", category: "avatar", price: 65, rarity: "rare" },
  { id: "av-frog", name: "Kurbağa", emoji: "🐸", category: "avatar", price: 35, rarity: "common" },
  // Temalar (kozetik)
  { id: "th-galaxy", name: "Galaksi Teması", emoji: "🌌", category: "theme", price: 90, rarity: "epic" },
  { id: "th-ocean", name: "Okyanus Teması", emoji: "🌊", category: "theme", price: 75, rarity: "rare" },
  { id: "th-forest", name: "Orman Teması", emoji: "🌳", category: "theme", price: 60, rarity: "rare" },
]

export function getShopItem(id: string): ShopItemDef | undefined {
  return SHOP_ITEMS.find((i) => i.id === id)
}

/** Dükkan görünümü — katalog + sahiplik durumu + bakiye */
export interface ShopView {
  items: (ShopItemDef & { owned: boolean })[]
  coins: number
  ownedAvatarEmojis: string[]
}

export async function getShopView(childId: string): Promise<ShopView | null> {
  const db = await getDb()
  const child = await db.collection("childProfiles").findOne({ _id: new ObjectId(childId) })
  if (!child) return null
  const owned = new Set<string>((child.ownedItems as string[]) ?? [])
  const ownedAvatarEmojis = SHOP_ITEMS.filter(
    (i) => i.category === "avatar" && owned.has(i.id)
  ).map((i) => i.emoji)
  return {
    items: SHOP_ITEMS.map((i) => ({ ...i, owned: owned.has(i.id) })),
    coins: (child.coins as number) ?? 0,
    ownedAvatarEmojis,
  }
}

/**
 * Bir item satın al. Sahipse veya bakiye yetersizse null döner.
 * Başarılıysa güncel bakiyeyi döner.
 */
export async function purchaseItem(
  childId: string,
  itemId: string
): Promise<number | null> {
  const item = getShopItem(itemId)
  if (!item) return null
  const db = await getDb()
  const filter = { _id: new ObjectId(childId) }
  const child = await db.collection("childProfiles").findOne(filter)
  if (!child) return null

  const owned = new Set<string>((child.ownedItems as string[]) ?? [])
  if (owned.has(itemId)) return null // zaten sahip
  if ((child.coins as number) ?? 0 < item.price) return null // bakiye yetersiz

  await db.collection("childProfiles").updateOne(filter, {
    $inc: { coins: -item.price },
    $addToSet: { ownedItems: itemId },
  })
  return (child.coins as number) - item.price
}

/** Sahip olunan bir avatarı kuşan (child.avatar güncelle). */
export async function equipAvatar(childId: string, emoji: string): Promise<boolean> {
  const db = await getDb()
  const filter = { _id: new ObjectId(childId) }
  const child = await db.collection("childProfiles").findOne(filter)
  if (!child) return false
  const owned = new Set<string>((child.ownedItems as string[]) ?? [])
  // Sahip olunan avatar item'lerinden biri mi?
  const allowed = SHOP_ITEMS.filter(
    (i) => i.category === "avatar" && owned.has(i.id)
  ).map((i) => i.emoji)
  // Veya başlangıçta seçilen avatar (child.avatar zaten set) — mevcut avatar serbest
  if (!allowed.includes(emoji)) return false
  await db.collection("childProfiles").updateOne(filter, { $set: { avatar: emoji } })
  return true
}

/**
 * Gamification component kütüphanesi — tek import noktası.
 *
 * Bağımlılık döngüsünün parçaları:
 *   import { XPBar, LevelBadge, StreakCounter, CoinDisplay,
 *            AchievementBadge, QuestCard, RewardCest } from "@/components/gamification"
 *
 * Yeni bir gamification mekaniği eklemek için: bu klasöre component ekle,
 * buradan export et. (Örn: LadderBoard, DailyCheckIn, AvatarPreview...)
 */
export { XPBar } from "./xp-bar"
export { LevelBadge } from "./level-badge"
export { StreakCounter } from "./streak-counter"
export { CoinDisplay } from "./coin-display"
export { AchievementBadge } from "./achievement-badge"
export type { BadgeData } from "./achievement-badge"
export { QuestCard } from "./quest-card"
export type { QuestData } from "./quest-card"
export { RewardChest } from "./reward-chest"
export type { ChestReward } from "./reward-chest"

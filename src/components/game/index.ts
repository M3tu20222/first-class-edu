/**
 * Oyun component kütüphanesi — tek import noktası.
 *
 * Yeni oyun yapmak için ihtiyacın olan her şey burada:
 *   import { GameShell, FlipCard, ChipSelector, WinModal, ScoreBoard } from "@/components/game"
 *
 * Yeni bir oyun mekaniği eklemek için: bu klasöre yeni bir component ekle,
 * buradan export et. Mevcut oyunlar bundan etkilenmez.
 */
export { GameShell } from "./game-shell"
export type { GameShellProps } from "./game-shell"
export { FlipCard } from "./game-card"
export type { FlipCardProps } from "./game-card"
export { ChipSelector } from "./chip-selector"
export type { ChipSelectorProps } from "./chip-selector"
export { ScoreBoard } from "./score-board"
export type { ScoreStat } from "./score-board"
export { WinModal } from "./win-modal"
export type { WinModalProps } from "./win-modal"
export { Confetti } from "./confetti"
export { ChoiceGrid } from "./choice-grid"
export type { ChoiceGridProps } from "./choice-grid"

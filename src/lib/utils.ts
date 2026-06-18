import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// XP hesaplama fonksiyonları
export function calculateLevel(xp: number): number {
  // Her seviye için gereken XP
  // Seviye 1: 0-100, Seviye 2: 101-300, Seviye 3: 301-600, vs.
  if (xp < 100) return 1
  if (xp < 300) return 2
  if (xp < 600) return 3
  if (xp < 1000) return 4
  if (xp < 1500) return 5
  if (xp < 2500) return 6
  if (xp < 4000) return 7
  if (xp < 6000) return 8
  if (xp < 8500) return 9
  return 10
}

export function xpForNextLevel(currentLevel: number): number {
  const thresholds = [100, 300, 600, 1000, 1500, 2500, 4000, 6000, 8500, 10000]
  return thresholds[currentLevel - 1] || 10000
}

export function xpProgress(xp: number, level: number): number {
  const prevThreshold = level === 1 ? 0 : [100, 300, 600, 1000, 1500, 2500, 4000, 6000, 8500][level - 2]
  const nextThreshold = xpForNextLevel(level)
  return ((xp - prevThreshold) / (nextThreshold - prevThreshold)) * 100
}

"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * AvatarPicker — çocuklar için emoji avatar ızgarası.
 * Çocuk profili oluşturma/deste'de kullanılır.
 */

export const KID_AVATARS = [
  "🦊", "🐰", "🦁", "🐼", "🐯", "🐨", "🐸", "🐵",
  "🦄", "🐲", "🐶", "🐱", "🐹", "🐻", "🐧", "🦉",
  "🐙", "🦕", "🐳", "🦋", "🦖", "🐬", "🦜", "🐝",
] as const

interface AvatarPickerProps {
  value?: string
  onChange: (emoji: string) => void
  className?: string
}

export function AvatarPicker({ value, onChange, className }: AvatarPickerProps) {
  return (
    <div className={cn("grid grid-cols-6 gap-2 sm:grid-cols-8", className)}>
      {KID_AVATARS.map((emoji) => {
        const active = value === emoji
        return (
          <button
            key={emoji}
            type="button"
            onClick={() => onChange(emoji)}
            className={cn(
              "grid aspect-square place-items-center rounded-2xl border-2 text-3xl transition-all",
              active
                ? "scale-110 border-primary bg-primary/20 shadow-lg"
                : "border-border hover:border-primary/50 hover:bg-secondary/50"
            )}
            aria-pressed={active}
            aria-label={`Avatar ${emoji}`}
          >
            {emoji}
          </button>
        )
      })}
    </div>
  )
}

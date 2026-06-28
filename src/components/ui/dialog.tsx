"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Dialog — modal pencere (kazanma ekranı, ayarlar, onay).
 * Radix bağımlılığı yok; portal + escape + dış tıklama ile kapanır.
 * Framer Motion kurulu ama burada hafif CSS geçişleri kullandık.
 */

interface DialogProps {
  open: boolean
  onClose: () => void
  children: React.ReactNode
  /** Arka planı kapatmayı engelle (oyun ortasında gibi) */
  disableBackdropClose?: boolean
  /** Kapatma (X) butonu göster */
  showClose?: boolean
  className?: string
}

export function Dialog({
  open,
  onClose,
  children,
  disableBackdropClose,
  showClose = true,
  className,
}: DialogProps) {
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => setMounted(true), [])

  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !disableBackdropClose) onClose()
    }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [open, onClose, disableBackdropClose])

  if (!mounted || !open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[100] grid place-items-center p-4"
      onClick={() => !disableBackdropClose && onClose()}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-in fade-in" />

      {/* Panel */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "relative z-10 w-full max-w-lg rounded-3xl border-2 border-primary/40 bg-card p-6 shadow-2xl",
          className
        )}
        role="dialog"
        aria-modal="true"
      >
        {showClose && !disableBackdropClose && (
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        )}
        {children}
      </div>
    </div>,
    document.body
  )
}

export function DialogHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mb-4 text-center", className)}>{children}</div>
}

export function DialogTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <h2 className={cn("text-3xl font-bold font-[var(--font-display)]", className)}>
      {children}
    </h2>
  )
}

export function DialogDescription({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-sm text-muted-foreground mt-1", className)}>{children}</p>
}

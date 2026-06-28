"use client"

import * as React from "react"
import { Dialog, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AvatarPicker } from "@/components/game/avatar-picker"
import type { ChildProfile } from "@/types/child"

/**
 * AddChildDialog — velinin çocuk profili oluşturduğu modal.
 * E-posta YOK: sadece isim + avatar + sınıf.
 * POST /api/parent/children → kaydet → onCreated(child).
 */
interface AddChildDialogProps {
  open: boolean
  onClose: () => void
  onCreated: (child: ChildProfile) => void
}

const GRADES = [1, 2, 3, 4]

export function AddChildDialog({ open, onClose, onCreated }: AddChildDialogProps) {
  const [name, setName] = React.useState("")
  const [avatar, setAvatar] = React.useState<string>("🦊")
  const [grade, setGrade] = React.useState(2)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState("")

  // Modal her açıldığında formu sıfırla
  React.useEffect(() => {
    if (open) {
      setName("")
      setAvatar("🦊")
      setGrade(2)
      setError("")
      setLoading(false)
    }
  }, [open])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    if (!name.trim()) {
      setError("Lütfen çocuğun adını gir")
      return
    }
    if (!avatar) {
      setError("Lütfen bir avatar seç")
      return
    }
    setLoading(true)
    try {
      const res = await fetch("/api/parent/children", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), avatar, grade }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Kayıt başarısız")
        return
      }
      onCreated(data as ChildProfile)
      onClose()
    } catch {
      setError("Bir hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} className="max-w-md">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 text-2xl">
          <span>👧</span> Çocuk Ekle
        </DialogTitle>
        <DialogDescription>
          Çocuğun için bir profil oluştur. E-posta gerekmez — sadece isim, avatar ve sınıf.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="mt-4 space-y-5">
        {/* Avatar */}
        <div>
          <label className="mb-2 block text-sm font-semibold">Avatar Seç</label>
          <AvatarPicker value={avatar} onChange={setAvatar} />
        </div>

        {/* İsim */}
        <div>
          <label htmlFor="child-name" className="mb-2 block text-sm font-semibold">
            Adı
          </label>
          <Input
            id="child-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Örn. Elif"
            maxLength={40}
            autoFocus
          />
        </div>

        {/* Sınıf */}
        <div>
          <label className="mb-2 block text-sm font-semibold">Sınıfı</label>
          <div className="flex gap-2">
            {GRADES.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGrade(g)}
                className={
                  "flex-1 rounded-2xl border-2 py-3 font-bold transition-all " +
                  (grade === g
                    ? "border-primary bg-primary/20 scale-105"
                    : "border-border hover:border-primary/50")
                }
              >
                {g}. Sınıf
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-2xl bg-destructive/10 p-3 text-center text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
            Vazgeç
          </Button>
          <Button type="submit" disabled={loading} className="flex-1">
            {loading ? "Ekleniyor..." : "Ekle ✨"}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

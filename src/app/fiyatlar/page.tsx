"use client"

import Link from "next/link"
import { PLANS } from "@/lib/plans"

/**
 * /fiyatlar — abonelik planları (Faz 5).
 * Planları gösterir. Ödeme altyapısı (iyzico) canlanana kadar satın alma
 * pasiftir; "Yakında" rozeti ile net iletişim.
 */

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4">
          <Link href="/" className="rounded-full bg-muted px-4 py-2 text-sm hover:bg-muted/80">
            ← Ana Sayfa
          </Link>
          <h1 className="text-2xl font-bold">💸 Planlar & Fiyatlar</h1>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-12">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Çocuğun için en uygun planı seç
          </h2>
          <p className="mt-3 text-muted-foreground">
            Ücretsiz başla, istersen premium'a geç. İptal kolay, istediğin an.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-4 py-2 text-sm font-semibold text-amber-600">
            🔒 Ödeme altyapısı yakında aktif olacak (iyzico ile)
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan) => {
            const highlight = plan.id === "premium"
            return (
              <div
                key={plan.id}
                className={`flex flex-col rounded-3xl border-2 p-6 ${
                  highlight
                    ? "border-primary bg-primary/5 shadow-lg"
                    : "border-border/50 bg-card"
                }`}
              >
                {highlight && (
                  <span className="mb-3 self-start rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                    En Popüler
                  </span>
                )}
                <div className="mb-2 text-4xl">{plan.icon}</div>
                <h3 className="text-xl font-bold">{plan.name}</h3>
                <p className="mb-4 text-sm text-muted-foreground">{plan.tagline}</p>

                <div className="mb-4">
                  <span className="text-4xl font-extrabold">₺{plan.priceMonthly}</span>
                  <span className="text-sm text-muted-foreground">
                    {plan.id === "school" ? "/öğrenci/ay" : "/ay"}
                  </span>
                </div>

                <ul className="mb-6 flex-1 space-y-2 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="text-emerald-500">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <button
                  disabled
                  className="w-full rounded-full bg-muted px-6 py-3 font-semibold text-muted-foreground"
                  title="Ödeme altyapısı yakında"
                >
                  {plan.id === "free" ? "Mevcut" : "Yakında"}
                </button>
              </div>
            )
          })}
        </div>

        <p className="mt-10 text-center text-xs text-muted-foreground">
          Tüm planlar KVKK uyumludur. Mesafeli satış sözleşmesi ve 14 gün iade
          hakkı ödeme aktif olunca paylaşılacaktır.
        </p>
      </main>
    </div>
  )
}

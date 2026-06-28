import { NextResponse } from "next/server"
import { verifyWebhookSignature, isPaymentReady } from "@/lib/payment/iyzico"

/**
 * POST /api/payment/webhook — iyzico ödeme sonucu (Faz 5 İSKELET).
 *
 * iyzico ödeme tamamlandığında burayı çağırır. İmza doğrulanır, ardından
 * kullanıcının abonelik durumu güncellenir (Subscription koleksiyonu).
 *
 * DURUM: Ödeme altyapısı anahtarları eklenene kadar 501 döner.
 */

export async function POST(req: Request) {
  if (!isPaymentReady()) {
    return NextResponse.json(
      { error: "Ödeme altyapısı yapılandırılmamış" },
      { status: 501 }
    )
  }

  const body = await req.text()
  const signature = req.headers.get("x-iyz-signature") ?? ""

  if (!verifyWebhookSignature({ signature, payload: body })) {
    return NextResponse.json({ error: "Geçersiz imza" }, { status: 401 })
  }

  // TODO (anahtar sonrası):
  // 1. body'i parse et → status, conversationId, paidPrice
  // 2. conversationId'den kullanıcıyı bul
  // 3. Subscription koleksiyonunu güncelle (plan, status, endDate)
  // 4. users.subscriptionPlan güncelle

  return NextResponse.json({ received: true })
}

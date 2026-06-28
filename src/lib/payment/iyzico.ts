/**
 * iyzico Ödeme İstemcisi — Faz 5 (İSKELET).
 *
 * DURUM: Sandbox test'i için iyzico API anahtarları gerekir:
 *   IYZICO_API_KEY, IYZICO_SECRET_KEY, IYZICO_BASE_URL (sandbox)
 * Anahtarlar yokken hiçbir fonksiyon ağ isteği atmaz; hepsi açık bir hata fırlatır
 * veya no-op döner. Gerçek ödeme akışı anahtar eklenince canlanır.
 *
 * iyzico, Türkiye pazarı için yaygın ödeme sağlayıcıdır (KVKK/marketplace uyumlu).
 * Akış: 3D Secure başlat → banka yönlendir → webhook ile sonuç → abonelik aktifleş.
 */

export interface IyzicoConfig {
  apiKey: string
  secretKey: string
  baseUrl: string // sandbox: https://sandbox-api.iyzipay.com
}

export function getIyzicoConfig(): IyzicoConfig | null {
  const apiKey = process.env.IYZICO_API_KEY
  const secretKey = process.env.IYZICO_SECRET_KEY
  const baseUrl =
    process.env.IYZICO_BASE_URL ?? "https://sandbox-api.iyzipay.com"
  if (!apiKey || !secretKey) return null
  return { apiKey, secretKey, baseUrl }
}

/** iyzico'nun hazır mı (anahtarlar set edilmiş mi)? */
export function isPaymentReady(): boolean {
  return getIyzicoConfig() !== null
}

/**
 * 3D Secure ödeme başlatma isteği imzala (gerçek implement anahtarla).
 * Dönüş: iyzico'ya POST'lanacak payload + imzalı header'lar.
 */
export async function create3DSPayment(opts: {
  buyerId: string
  buyerEmail: string
  price: number
  conversationId: string
  callbackUrl: string
}): Promise<{ ok: false; error: string; payload?: never } | { ok: true; payload: unknown }> {
  const config = getIyzicoConfig()
  if (!config) {
    return {
      ok: false,
      error:
        "Ödeme altyapısı yapılandırılmamış (IYZICO_API_KEY/SECRET_KEY gerekir).",
    }
  }

  // TODO (anahtar sonrası):
  // 1. randomKey + timestamp üret
  // 2. HMAC-SHA1 imza: base64(sha1(apiKey + randomKey + secretKey + ...))
  // 3. /payment/3dsecure/initialize POST
  // 4. dönen htmlContent'i istemciye ilet → banka 3DS yönlendirmesi
  void opts
  return {
    ok: true,
    payload: {
      conversationId: opts.conversationId,
      price: opts.price,
      note: "İmza + ağ çağrısı IYZICO anahtarları eklenince implement edilecek.",
    },
  }
}

/**
 * Webhook imzası doğrula (iyzico'dan gelen ödeme sonucunu teyit et).
 */
export function verifyWebhookSignature(opts: {
  signature: string
  payload: unknown
}): boolean {
  const config = getIyzicoConfig()
  if (!config) return false
  // TODO: HMAC-SHA1 ile imzayı doğrula
  void opts
  return false
}

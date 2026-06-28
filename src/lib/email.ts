/**
 * E-posta altyapısı — Faz 4 (STUB).
 *
 * DURUM: E-posta göndermek için bir sağlayıcı anahtarı gerekir
 * (Resend önerilir: RESEND_API_KEY veya Nodemailer + SMTP).
 * Anahtar .env.local'a eklenene kadar bu modül e-postaları göndermez,
 * yalnızca sunucu log'una yazar (geliştirme gözetimi için).
 *
 * Faz 4 "mini bildirim" akışları (haftalık veli özeti, rozet kutlama,
 * seri kırılma uyarısı) bu arayüzü kullanır:
 *
 *   await sendEmail({ to, subject, html })
 *
 * Gerçek entegrasyon için:
 *   1. `npm i resend`
 *   2. RESEND_API_KEY ve MAIL_FROM'u .env.local'a ekle
 *   3. Aşağıdaki sendEmail'i Resend ile implement et
 */

export interface EmailPayload {
  to: string
  subject: string
  html: string
}

/** Şablon: haftalık veli özeti */
export function weeklyParentSummaryTemplate(opts: {
  parentName: string
  childName: string
  gamesPlayed: number
  correct: number
  topSubject: string
}): EmailPayload {
  return {
    to: "", // velinin e-postası çağrıda set edilir
    subject: `${opts.childName} bu hafta ${opts.gamesPlayed} oyun oynadı 🎮`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto">
        <h2>Merhaba ${opts.parentName},</h2>
        <p>${opts.childName} bu hafta <strong>${opts.gamesPlayed} oyun</strong> oynadı ve
        <strong>${opts.correct} doğru cevap</strong> verdi. 🎉</p>
        <p>En çok ilgilendiği ders: <strong>${opts.topSubject}</strong>.</p>
        <p>Panelinden detaylı raporu görebilirsin.</p>
      </div>
    `,
  }
}

/**
 * E-posta gönder. Sağlayıcı anahtarı yoksa log'a yazar (geliştirme).
 * Anahtar varsa (ileride) Resend/SMTP üzerinden gönderir.
 */
export async function sendEmail(payload: EmailPayload): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    // Geliştirme: log'la, başarılı say (UI akışı kırılmasın)
    console.log(`[email stub] → ${payload.to} :: ${payload.subject}`)
    return true
  }
  // TODO (Faz 6): Resend ile gerçek gönderim
  // const { default: Resend } = await import("resend")
  // const resend = new Resend(apiKey)
  // await resend.emails.send({ from: process.env.MAIL_FROM!, ...payload })
  console.log(`[email] → ${payload.to} :: ${payload.subject}`)
  return true
}

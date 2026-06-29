import { z } from "zod"

/**
 * API input validasyonu (Faz 6 güvenlik).
 *
 * Tüm POST/PATCH route'ları istek gövdesini Zod şemasıyla doğrular:
 *   const parsed = await parseBody(req, createChildSchema)
 *   if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 })
 *
 * Bu; MongoDB injection, tip karışıklığı ve bozuk veriyi kaynaktan önler.
 */

export async function parseBody<T>(
  req: Request,
  schema: z.ZodType<T>
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    const json = await req.json()
    const res = schema.safeParse(json)
    if (!res.success) {
      return { ok: false, error: res.error.issues[0]?.message ?? "Geçersiz istek" }
    }
    return { ok: true, data: res.data }
  } catch {
    return { ok: false, error: "Geçersiz JSON" }
  }
}

// ── Şemalar ──

export const createChildSchema = z.object({
  name: z.string().trim().min(1, "İsim gerekli").max(40),
  avatar: z.string().trim().min(1, "Avatar gerekli").max(10),
  grade: z.number().int().min(1).max(8).default(2),
})

export const gameResultSchema = z.object({
  gameId: z.string().trim().min(1),
  score: z.number().min(0).max(100000),
  correct: z.number().int().min(0),
  total: z.number().int().min(0),
  durationSec: z.number().int().min(0).max(60 * 60 * 4),
  perfect: z.boolean().optional(),
  meta: z.record(z.string(), z.unknown()).optional(),
})

export const activeChildSchema = z.object({
  childProfileId: z.string().trim().min(1),
})

export const shopBuySchema = z.object({
  itemId: z.string().trim().min(1),
})

export const questClaimSchema = z.object({
  defId: z.string().trim().min(1),
})

export const avatarEquipSchema = z.object({
  emoji: z.string().trim().min(1).max(10),
})

export const screenTimeSchema = z.object({
  screenTimeLimitMin: z.number().int().min(0).max(600),
})

export const joinClassSchema = z.object({
  code: z.string().trim().min(4, "Kod çok kısa").max(8),
})

export const createClassSchema = z.object({
  name: z.string().trim().min(1, "Sınıf adı gerekli").max(40),
})

export const adminRoleSchema = z.object({
  role: z.enum(["PARENT", "TEACHER", "STUDENT", "ADMIN"]),
})

export const assignmentSchema = z.object({
  classId: z.string().trim().min(1),
  gameId: z.string().trim().min(1),
  title: z.string().trim().max(80).optional(),
  targetCount: z.number().int().min(1).max(100).optional(),
  dueDate: z.string().trim().optional(),
})

// ── Yıllık planlar (admin edit) ──
// Admin edit modu tüm planı PUT'lar. Şema, annual-plans.ts'teki tiplerle
// birebir; bozuk/gereksiz veriyi kaynaktan önler. Tarihler serbest string
// ("8 Eylül 2025" gibi Türkçe format) — parse getThemeStatus'ta yapılır.

const planThemeSchema = z.object({
  order: z.union([z.number(), z.string()]),
  title: z.string().trim().min(1, "Tema adı gerekli").max(120),
  startDate: z.string().trim().min(1),
  endDate: z.string().trim().min(1),
  hours: z.string().trim().max(40),
  note: z.string().trim().max(500).optional(),
})

const subjectPlanSchema = z.object({
  id: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(60),
  icon: z.string().trim().min(1).max(10),
  color: z.enum([
    "blue", "green", "purple", "orange", "pink", "red", "indigo", "cyan", "yellow", "teal",
  ]),
  weeklyHours: z.number().int().min(0).max(40),
  subject: z.enum(["math", "turkish", "science", "social", "art", "music", "pe", "general"]),
  themes: z.array(planThemeSchema).max(60),
})

export const annualPlansSchema = z.object({
  subjects: z.array(subjectPlanSchema).min(1, "En az bir ders gerekli").max(20),
})

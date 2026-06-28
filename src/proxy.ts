import { NextResponse, type NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"

/**
 * Proxy (eski adıyla middleware) — rol bazlı erişim koruması (Faz 4).
 *
 * Next.js 16'da `middleware.ts` → `proxy.ts` olarak yeniden adlandırıldı.
 * Her istekten ÖNCE çalışır. JWT cookie'sini (getNextAuth secret ile)
 * doğrular, rolü okur ve rota yetkisini denetler.
 *
 *   /parent/*, /ogrenci/*, /oyun/*  → sadece PARENT
 *   /ogretmen/*                      → sadece TEACHER
 *
 * API route'ları korunmaz (matcher dışı); onlar kendi getServerSession
 * kontrollerini yapar. Fail-closed: token yoksa → login'e yönlen.
 */

const ROLE_ROUTES: { prefix: string; roles: string[] }[] = [
  { prefix: "/parent", roles: ["PARENT"] },
  { prefix: "/ogrenci", roles: ["PARENT"] },
  { prefix: "/oyun", roles: ["PARENT"] },
    // Oyun kütüphanesi: yalnızca giriş yapmış kullanıcı (her rol) açabilir
    { prefix: "/games", roles: ["PARENT", "TEACHER", "STUDENT", "ADMIN"] },
    // Yıllık planlar: giriş yapmış herkes (veli/öğretmen/öğrenci/admin) görebilir
    { prefix: "/yillik-planlar", roles: ["PARENT", "TEACHER", "STUDENT", "ADMIN"] },
  { prefix: "/ogretmen", roles: ["TEACHER"] },
  // Admin paneli → sadece ADMIN
  { prefix: "/admin", roles: ["ADMIN"] },
  // Eski okul-yönetimi seed ekranları (tüm okulun PII'ı) → sadece ADMIN.
  // NOT: Asıl kilit ilgili /api/* route'larında (requireRole). Bu sadece UX.
  { prefix: "/ogrenciler", roles: ["ADMIN"] },
  { prefix: "/ogretmenler", roles: ["ADMIN"] },
  { prefix: "/dersler", roles: ["ADMIN"] },
  { prefix: "/siniflar", roles: ["ADMIN"] },
]

export async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname
  const rule = ROLE_ROUTES.find(
    (r) => path === r.prefix || path.startsWith(r.prefix + "/")
  )
  if (!rule) return NextResponse.next()

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
  if (!token) {
    // Girişsiz manuel erişim → anasayfaya yönlendir (oradan giriş yapılır)
    return NextResponse.redirect(new URL("/", req.url))
  }

  if (!rule.roles.includes(token.role as string)) {
    // Yanlış rol → dashboard'a gönder
    return NextResponse.redirect(new URL("/dashboard", req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/parent/:path*",
    "/ogrenci/:path*",
    "/oyun/:path*",
    "/games/:path*",
    "/yillik-planlar/:path*",
    "/ogretmen/:path*",
    "/admin/:path*",
    "/ogrenciler/:path*",
    "/ogretmenler/:path*",
    "/dersler/:path*",
    "/siniflar/:path*",
  ],
}

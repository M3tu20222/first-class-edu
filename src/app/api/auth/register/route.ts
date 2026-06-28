import { NextResponse } from "next/server"
import { createUser } from "@/lib/auth/config"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, password, role, gender } = body

    // Validation
    if (!name || !email || !password || !role) {
      return NextResponse.json(
        { error: "Tüm alanlar gereklidir" },
        { status: 400 }
      )
    }

    // GÜVENLİK: rol kendi kendine atanamaz. ADMIN ASLA kayıttan verilmez,
    // yoksa biri kendini admin yapıp tüm okul PII'ına erişir. Sadece bu üçü.
    const ALLOWED_SIGNUP_ROLES = ["PARENT", "TEACHER", "STUDENT"]
    if (!ALLOWED_SIGNUP_ROLES.includes(role)) {
      return NextResponse.json(
        { error: "Geçersiz rol seçimi" },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Şifre en az 6 karakter olmalı" },
        { status: 400 }
      )
    }

    // In production, hash the password with bcrypt!
    // const hashedPassword = await bcrypt.hash(password, 10)

    const user = await createUser({
      name,
      email,
      password, // In production: hashedPassword
      role,
      gender,
    })

    // Şifreyi cevapta döndürme
    const userWithoutPassword = { ...(user as Record<string, unknown>) }
    delete userWithoutPassword.password

    return NextResponse.json(
      { user: userWithoutPassword, message: "Kayıt başarılı" },
      { status: 201 }
    )
  } catch (error) {
    console.error("Register error:", error)

    if (error instanceof Error && error.message === "User already exists") {
      return NextResponse.json(
        { error: "Bu e-posta ile kayıtlı bir kullanıcı var" },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: "Kayıt sırasında bir hata oluştu" },
      { status: 500 }
    )
  }
}

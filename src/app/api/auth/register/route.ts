import { NextResponse } from "next/server"
import { createUser, getMongoClient } from "@/lib/auth/config"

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

    // Don't return password in response
    const { password: _, ...userWithoutPassword } = user as any

    return NextResponse.json(
      { user: userWithoutPassword, message: "Kayıt başarılı" },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Register error:", error)

    if (error.message === "User already exists") {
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

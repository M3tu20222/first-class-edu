"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function RegisterPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "STUDENT",
    gender: "",
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Şifreler eşleşmiyor")
      return
    }

    if (formData.password.length < 6) {
      setError("Şifre en az 6 karakter olmalı")
      return
    }

    if (formData.role === "STUDENT" && !formData.gender) {
      setError("Lütfen cinsiyet seçin (tema için gerekli)")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          gender: formData.gender || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Bir hata oluştu")
        return
      }

      // Redirect to login
      router.push("/auth/login?registered=true")
    } catch (err) {
      setError("Bir hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        {/* Logo/Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-primary animate-bounce-soft">
            Kayıt Ol ✨
          </h1>
          <p className="mt-2 text-muted-foreground">
            Ailemize katıl ve öğrenmeye başla!
          </p>
        </div>

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="space-y-4">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium mb-3">
                Ben bir...
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: "STUDENT", label: "👧 Öğrenci", color: "bg-pink-100" },
                  { value: "PARENT", label: "👩 Veli", color: "bg-purple-100" },
                  { value: "TEACHER", label: "👨‍🏫 Öğretmen", color: "bg-blue-100" },
                ].map((role) => (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, role: role.value })}
                    className={`p-3 rounded-xl border-2 transition-all ${
                      formData.role === role.value
                        ? "border-primary bg-primary/20"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-2xl">{role.label.split(" ")[0]}</div>
                      <div className="text-xs">{role.label.split(" ")[1]}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-2">
                Ad Soyad
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-2xl border-2 border-border bg-background focus:border-primary focus:outline-none transition-colors"
                placeholder="Adın"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2">
                E-posta
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-2xl border-2 border-border bg-background focus:border-primary focus:outline-none transition-colors"
                placeholder="ornek@email.com"
              />
            </div>

            {/* Gender Selection (for students) */}
            {formData.role === "STUDENT" && (
              <div>
                <label className="block text-sm font-medium mb-3">
                  Tema Rengi
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: "female", label: "💖 Pembe", color: "bg-pink-200" },
                    { value: "male", label: "💙 Mavi", color: "bg-blue-200" },
                  ].map((gender) => (
                    <button
                      key={gender.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, gender: gender.value })}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        formData.gender === gender.value
                          ? "border-primary bg-primary/30 scale-105"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <div className="text-center">
                        <div className="text-2xl">{gender.label}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-2">
                Şifre
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-2xl border-2 border-border bg-background focus:border-primary focus:outline-none transition-colors"
                placeholder="En az 6 karakter"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2">
                Şifre Tekrar
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-2xl border-2 border-border bg-background focus:border-primary focus:outline-none transition-colors"
                placeholder="Şifreni tekrar gir"
              />
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-2xl bg-destructive/10 text-destructive text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full px-8 py-4 text-lg font-semibold rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Kayıt yapılıyor..." : "Kayıt Ol 🎉"}
          </button>
        </form>

        {/* Login Link */}
        <p className="text-center text-muted-foreground">
          Zaten hesabın var mı?{" "}
          <Link
            href="/auth/login"
            className="font-semibold text-primary hover:underline"
          >
            Giriş Yap
          </Link>
        </p>

        {/* Back to Home */}
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Ana Sayfaya Dön
          </Link>
        </div>
      </div>
    </div>
  )
}

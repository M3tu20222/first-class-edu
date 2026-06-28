"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login")
    } else if (status === "authenticated" && session?.user?.role) {
      // Redirect based on role
      switch (session.user.role) {
        case "PARENT":
          router.push("/parent")
          break
        case "STUDENT":
          router.push("/student")
          break
        case "TEACHER":
          router.push("/ogretmen")
          break
        case "ADMIN":
          router.push("/admin")
          break
        default:
          router.push("/")
      }
    }
  }, [status, session, router])

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🎒</div>
          <p className="text-xl text-muted-foreground">Yükleniyor...</p>
        </div>
      </div>
    )
  }

  return null
}

import { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: string
      gender?: string
      theme?: string
      xp?: number
      level?: number
    } & DefaultSession["user"]
  }

  interface User {
    id: string
    role: string
    gender?: string
    theme?: string
    xp?: number
    level?: number
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    role: string
    gender?: string
    theme?: string
    xp?: number
    level?: number
  }
}

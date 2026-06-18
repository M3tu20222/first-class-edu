import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { MongoClient } from "mongodb"

// MongoDB connection helper
let client: MongoClient | null = null

async function getMongoClient() {
  if (!client) {
    const uri = process.env.DATABASE_URL
    if (!uri) {
      throw new Error("DATABASE_URL environment variable is not set")
    }
    client = new MongoClient(uri)
    await client.connect()
  }
  return client
}

// Helper functions for user operations
async function findUserByEmail(email: string) {
  const client = await getMongoClient()
  const users = client.db().collection("User")
  return await users.findOne({ email })
}

async function findUserById(id: string) {
  const client = await getMongoClient()
  const users = client.db().collection("User")
  return await users.findOne({ _id: id })
}

async function createUser(userData: {
  email: string
  name: string
  password: string
  role: string
  gender?: string
}) {
  const client = await getMongoClient()
  const users = client.db().collection("User")

  // Check if user already exists
  const existing = await users.findOne({ email: userData.email })
  if (existing) {
    throw new Error("User already exists")
  }

  const result = await users.insertOne({
    ...userData,
    xp: 0,
    level: 1,
    badgeIds: [],
    theme: "auto",
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  return await users.findOne({ _id: result.insertedId })
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email ve ş gerekiyor")
        }

        const user = await findUserByEmail(credentials.email)

        if (!user) {
          throw new Error("Kullanıcı bulunamadı")
        }

        // In production, use bcrypt to compare passwords
        // const isValid = await bcrypt.compare(credentials.password, user.password)
        const isValid = credentials.password === user.password

        if (!isValid) {
          throw new Error("Hatalı şifre")
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          gender: user.gender,
          theme: user.theme,
          xp: user.xp,
          level: user.level,
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.gender = user.gender
        token.theme = user.theme
        token.xp = user.xp
        token.level = user.level
      }
      return token
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
        session.user.gender = token.gender as string
        session.user.theme = token.theme as string
        session.user.xp = token.xp as number
        session.user.level = token.level as number
      }
      return session
    },
  },

  pages: {
    signIn: "/auth/login",
    signUp: "/auth/register",
    error: "/auth/error",
  },

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  secret: process.env.NEXTAUTH_SECRET,
}

// Export helper functions
export { findUserByEmail, findUserById, createUser, getMongoClient }

import NextAuth, { DefaultSession, type NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcrypt"

declare module "next-auth" {
  interface User {
    id: string
    username: string
    name?: string
    role: string
    status?: string
  }

  interface Session {
    user: {
      id: string
      username: string
      name?: string
      kode: string
      role: string
      status?: string
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    username: string
    name?: string
    kode: string
    role: string
    status?: string
  }
}

const prisma = new PrismaClient()

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password)
          throw new Error("Masukkan username dan password")

        // 🔍 Ambil user dari database
        const user = await prisma.user.findUnique({
          where: { username: credentials.username },
        })

        if (!user) throw new Error("Akun tidak ditemukan")

        // 🔒 Verifikasi password dengan bcrypt
        const isValid = await bcrypt.compare(credentials.password, user.password)
        if (!isValid) throw new Error("Password salah")

        // 🟡 Validasi status akun
        if (user.role !== "admin" && user.status === "pending")
          throw new Error("Akun belum diverifikasi oleh admin")

        // ✅ Return data user
        return {
          id: String(user.id),
          username: user.username,
          name: user.name || undefined,
          role: user.role,
          status: user.status,
        }
      },
    }),
  ],

  session: { strategy: "jwt" },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.username = user.username
        token.name = user.name
        token.status = user.status
      }
      return token
    },

    async session({ session, token }) {
      session.user = {
        ...session.user, // ⬅️ gunakan spread untuk mempertahankan properti default
        id: token.id as string,
        role: token.role as string,
        username: token.username as string,
        name: token.name as string | undefined,
        status: token.status as string,
      }
      return session
    },
    

    async redirect({ url, baseUrl }) {
      // Setelah login, arahkan ke dashboard
      if (url === "/signin" || url.includes("/signin")) return `${baseUrl}/dashboard`
      if (url.startsWith("/")) return `${baseUrl}${url}`
      if (new URL(url).origin === baseUrl) return url
      return `${baseUrl}/dashboard`
    },
  },

  pages: {
    signIn: "/signin", // 👈 pastikan sesuai dengan file page kamu
  },

  secret: process.env.NEXTAUTH_SECRET,
}

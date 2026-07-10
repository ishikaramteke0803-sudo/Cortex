import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
// Uncomment and import if needed later: import { PrismaAdapter } from "@auth/prisma-adapter"
// import bcrypt from "bcryptjs"

export const { handlers, auth, signIn, signOut } = NextAuth({
  // adapter: PrismaAdapter(prisma), // Requires @auth/prisma-adapter (commented out for simplicity in this demo to get it working faster without extra dependencies, we will just use DB directly for credentials check)
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "you@example.com" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        
        try {
          const user = await prisma.user.findUnique({
            where: { email: credentials.email as string }
          })
          
          if (!user || user.password !== credentials.password) {
            // If user doesn't exist, this is a demo, let's just create them for ease of use (aka auto-signup)
            // In a real app we would have a separate signup page and proper password hashing
            if (!user && credentials.password) {
              const newUser = await prisma.user.create({
                data: {
                  email: credentials.email as string,
                  password: credentials.password as string, // WARNING: Store hashed in production!
                  name: (credentials.email as string).split("@")[0]
                }
              })
              return newUser
            }
            return null
          }
          
          return user
        } catch (e) {
          console.error("Auth error", e)
          return null
        }
      }
    })
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    session: async ({ session, token }) => {
      if (token.sub && session.user) {
        session.user.id = token.sub
      }
      return session
    },
    jwt: async ({ token, user }) => {
      if (user) {
        token.sub = user.id
      }
      return token
    }
  }
})

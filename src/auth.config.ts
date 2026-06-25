import type { NextAuthConfig } from 'next-auth'

/**
 * Edge-safe Auth.js config: no database or Node-only imports here, because this
 * is what middleware loads. The Credentials provider (which needs Prisma) is
 * added only in src/auth.ts, which runs in the Node runtime.
 */
export const authConfig: NextAuthConfig = {
  // Self-hosted (not on Vercel): trust the deployment host. In production set
  // AUTH_URL to your canonical URL.
  trustHost: true,
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [],
  callbacks: {
    // Gate the app: everything except the login page requires a session.
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user
      const isLogin = request.nextUrl.pathname.startsWith('/login')
      if (isLogin) return true
      return isLoggedIn
    },
  },
}

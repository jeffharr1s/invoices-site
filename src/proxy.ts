import NextAuth from 'next-auth'
import { authConfig } from '@/auth.config'

// Next.js 16 renamed the "middleware" convention to "proxy". Uses the edge-safe
// config (no Prisma) to check the session cookie; the `authorized` callback in
// authConfig decides access.
const { auth } = NextAuth(authConfig)

export default auth

export const config = {
  // Run on everything except Next internals, the auth API, and static assets.
  matcher: ['/((?!api/auth|_next/static|_next/image|favicon.ico).*)'],
}

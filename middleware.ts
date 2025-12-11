import { authMiddleware } from '@clerk/nextjs'
import { clerkClient } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { getAccountTypeFromPath } from '@/lib/account/account-utils'
import { getDashboardPath } from '@/lib/routing/role-routes'

// Check if Clerk keys are configured
const hasClerkKeys = !!(
  process.env.CLERK_SECRET_KEY &&
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
)

const publicRoutePatterns = [
  /^\/$/,
  /^\/landing/,
  /^\/onboarding(.*)/,
  /^\/auth-callback(.*)/,
  /^\/auth-redirect(.*)/,
  /^\/pricing/,
  /^\/sign-in(.*)/,
  /^\/sign-up(.*)/,
  /^\/sign-out(.*)/,
  /^\/invitations\/accept(.*)/,
  /^\/api\/roles(.*)/,
  /^\/api\/webhooks(.*)/,
  /^\/api\/auth\/set-account-type/,
  /^\/api\/users(.*)/,
  /^\/api\/invitations\/accept(.*)/,
]

const accountRoutePatterns = [
  /^\/dashboard$/,
  /^\/client(.*)/,
  /^\/legacy/,
  /^\/communication/,
  /^\/shared/,
  /^\/documents/,
  /^\/people/,
  /^\/tasks/,
  /^\/interview/,
  /^\/settings/,
  /^\/invitations/,
  /^\/subscription/,
]

const matchRoute = (pathname: string, patterns: RegExp[]) =>
  patterns.some((pattern) => pattern.test(pathname))

// Simple in-memory cache for role lookups (prevents excessive API calls)
const roleCache = new Map<string, { role: string | null; timestamp: number }>()
const CACHE_TTL = 60000 // 1 minute cache

const securedMiddleware = authMiddleware({
  publicRoutes: (req) => matchRoute(req.nextUrl.pathname, publicRoutePatterns),

  async afterAuth(auth, req) {
    const { userId, sessionClaims } = auth
  const pathname = req.nextUrl.pathname

    if (matchRoute(pathname, publicRoutePatterns)) {
    return NextResponse.next()
  }

  if (!userId) {
      if (pathname.startsWith('/onboarding')) {
      return NextResponse.next()
    }
    return NextResponse.redirect(new URL('/', req.url))
  }

  let role =
    (sessionClaims as any)?.publicMetadata?.activeRole ||
    (sessionClaims as any)?.metadata?.activeRole ||
      (sessionClaims as any)?.publicMetadata?.role ||
    (sessionClaims as any)?.metadata?.role ||
    (sessionClaims as any)?.role ||
    null

  // If not in session claims, check cache first
  if (!role) {
    const cached = roleCache.get(userId)
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      role = cached.role
    }
  }

  if (!role) {
    const lastError = roleCache.get(`${userId}_error`)
      const shouldRetry = !lastError || Date.now() - lastError.timestamp > 30000
    
    if (shouldRetry) {
      try {
          const user = await clerkClient.users.getUser(userId)
        role =
            (user.publicMetadata as any)?.activeRole ||
            (user.publicMetadata as any)?.role ||
          (user.privateMetadata as any)?.role ||
          null
        
        roleCache.set(userId, { role, timestamp: Date.now() })
        roleCache.delete(`${userId}_error`)
      } catch (err: any) {
        if (err?.status === 429 || err?.code === 'too_many_requests') {
          roleCache.set(`${userId}_error`, { role: null, timestamp: Date.now() })
          
          const cached = roleCache.get(userId)
          if (cached) {
            role = cached.role
          } else {
            console.warn('Rate limited, using fallback role check')
          }
        } else {
          console.error('Middleware role lookup failed:', err)
        }
      }
    } else {
      const cached = roleCache.get(userId)
      if (cached) {
        role = cached.role
      }
    }
  }

  const allowedRoles = ['client', 'lawyer', 'agency', 'financial-advisor', 'family']

  // Only redirect to account-type if:
  // 1. User has no role AND
  // 2. They're not already on onboarding/account-type AND
  // 3. They're not on a public route
  if (!role || !allowedRoles.includes(role as string)) {
    // Allow access to account-type page for new sign-ups or adding new account types
    if (pathname.startsWith('/onboarding/account-type')) {
      return NextResponse.next()
    }
    // Allow access to sign-up/sign-in pages
    if (pathname.startsWith('/sign-up') || pathname.startsWith('/sign-in') || pathname.startsWith('/login')) {
      return NextResponse.next()
    }
    // Only redirect if user is trying to access protected routes without a role
    if (!pathname.startsWith('/onboarding') && !pathname.startsWith('/sign-up') && !pathname.startsWith('/sign-in')) {
      return NextResponse.redirect(new URL('/onboarding/account-type', req.url))
    }
    return NextResponse.next()
  }

  if (pathname.startsWith('/shared')) {
    return NextResponse.next()
  }

  const pathAccountType = getAccountTypeFromPath(pathname)

  if (pathAccountType && role !== pathAccountType) {
    if (pathAccountType === 'client' && role === 'family') {
      return NextResponse.next()
    }
    
    const dashboardPath = getDashboardPath(role as any)
    return NextResponse.redirect(new URL(dashboardPath, req.url))
  }
  
  if (pathname.startsWith('/lawyer') && role === 'client') {
    return NextResponse.redirect(new URL(getDashboardPath('client'), req.url))
  }
  
  if ((pathname.startsWith('/client/') || pathname === '/client') && role === 'lawyer') {
    return NextResponse.redirect(new URL(getDashboardPath('lawyer'), req.url))
  }

  if (pathname === '/dashboard') {
    return NextResponse.redirect(new URL(getDashboardPath(role as any), req.url))
  }

  return NextResponse.next()
  },
})

// Export the appropriate middleware depending on env presence
export default function middleware(req: any) {
  if (!hasClerkKeys) {
    // Bypass auth if keys are missing (development safety)
    return NextResponse.next()
  }
  // Delegate to secured middleware
  // @ts-ignore - Next.js middleware signature
  return securedMiddleware(req)
}

export const config = {
  matcher: [
    '/((?!.+\\.[\\w]+$|_next).*)',
    '/',
  ],
}

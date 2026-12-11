import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  // Search discovery files must work without a member session or an auth network call.
  if (request.nextUrl.pathname === "/robots.txt" || request.nextUrl.pathname === "/sitemap.xml") {
    return NextResponse.next()
  }
  if (request.nextUrl.pathname === "/api/stripe/webhook") return NextResponse.next()
  // The cron handler validates its own bearer secret; it does not use member cookies.
  if (request.nextUrl.pathname === "/api/cron/notifications") return NextResponse.next()

  let supabaseResponse = NextResponse.next({
    request,
  })

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const path = request.nextUrl.pathname
    if (/^\/(admin|member|onboarding)(\/|$)/.test(path)) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    return supabaseResponse
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const path = request.nextUrl.pathname
  const isPublicRoute =
    path === '/' ||
    path.startsWith('/about') ||
    path.startsWith('/contact') ||
    path.startsWith('/success-stories') ||
    path.startsWith('/privacy') ||
    path.startsWith('/terms') ||
    path.startsWith('/api/auth/callback')
  const isAuthRoute = path.startsWith('/login') || path.startsWith('/register') || path.startsWith('/verify-email') || path.startsWith('/forgot-password') || path.startsWith('/reset-password')

  if (!user && !isPublicRoute && !isAuthRoute) {
    // No user, and they are trying to access a protected route
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    const login = NextResponse.redirect(url)
    for (const cookie of supabaseResponse.cookies.getAll()) login.cookies.set(cookie)
    return login
  }

  return supabaseResponse
}

import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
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
    return NextResponse.redirect(url)
  }

  // Signed-in users may still need /reset-password (the reset link signs them in first)
  if (user && isAuthRoute && !path.startsWith('/reset-password')) {
    // User is logged in, but trying to access auth pages
    // Redirect them to onboarding or dashboard depending on profile status
    // For middleware, it's safer to just redirect to onboarding and let the page logic handle it,
    // or let a layout fetch profile data since we want to avoid extra DB calls in edge middleware if possible.
    const url = request.nextUrl.clone()
    url.pathname = '/onboarding'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

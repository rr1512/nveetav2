import { NextRequest, NextResponse } from 'next/server'
import { verifyToken, getUserById } from './lib/auth'
<<<<<<< HEAD
import { supabaseAdmin } from './lib/supabase-admin'

// Define protected routes
const protectedRoutes = ['/dashboard', '/settings']
const adminRoutes = ['/admin']
=======

// Define protected routes
const protectedRoutes = ['/dashboard', '/settings']
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
const authRoutes = ['/login']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get('auth-token')?.value

  // Check if user is authenticated (JWT valid AND user exists in database)
  let isAuthenticated = false
<<<<<<< HEAD
  let isAdmin = false
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
  if (token) {
    const payload = await verifyToken(token)
    if (payload) {
      const user = await getUserById(payload.userId)
      isAuthenticated = user !== null
<<<<<<< HEAD
      
      // Check if user is admin
      if (user) {
        const { data } = await supabaseAdmin
          .from('users')
          .select('role')
          .eq('id', user.id)
          .single()
        
        isAdmin = data?.role === 'admin' || data?.role === 'super_admin'
      }
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
    }
  }

  // Redirect authenticated users away from auth pages
  if (isAuthenticated && authRoutes.includes(pathname)) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // Redirect unauthenticated users to login
  if (!isAuthenticated && protectedRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

<<<<<<< HEAD
  // Redirect non-admin users away from admin routes
  if (!isAdmin && adminRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
  // Redirect root to dashboard if authenticated, otherwise to login
  if (pathname === '/') {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    } else {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)']
}
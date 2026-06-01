import { NextRequest, NextResponse } from 'next/server';

const PUBLIC_ROUTES = ['/login', '/signup', '/forgot-password'];
const API_ROUTES = ['/api'];
const STATIC_FILES = ['/_next/static', '/_next/image', '/favicon.ico', '/public'];

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Allow static files and API routes
  if (STATIC_FILES.some((file) => pathname.startsWith(file))) {
    return NextResponse.next();
  }

  if (API_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Allow public routes
  if (PUBLIC_ROUTES.includes(pathname)) {
    return NextResponse.next();
  }

  // Check for auth token in cookie
  const tokenCookie = request.cookies.get('client-auth-storage');
  let hasToken = false;

  if (tokenCookie?.value) {
    try {
      const storageData = JSON.parse(tokenCookie.value);
      hasToken = !!storageData.state?.token;
    } catch {
      // Cookie parsing failed, treat as no token
    }
  }

  // Redirect to login if no token for protected routes
  if (!hasToken) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

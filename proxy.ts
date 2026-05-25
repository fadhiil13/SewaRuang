import { NextRequest, NextResponse } from 'next/server';

// ─── Route config ─────────────────────────────────────────────────────────────
const PROTECTED_ROUTES = ['/dashboard', '/checkout'];
const ADMIN_ROUTES = ['/admin'];

// ─── Token decoder (lightweight — no external lib needed in edge runtime) ─────
interface JwtPayload {
  sub: string;
  email: string;
  role: 'user' | 'admin';
  exp: number;
  iat: number;
}

function decodeJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    // atob is available in the Edge runtime
    const payload = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
    const parsed = JSON.parse(payload) as JwtPayload;
    // Check expiry
    if (parsed.exp && parsed.exp * 1000 < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function matchesRoutes(pathname: string, routes: string[]): boolean {
  return routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

// ─── Proxy (Pengganti Middleware di Next.js 16+) ──────────────────────────────
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = matchesRoutes(pathname, PROTECTED_ROUTES);
  const isAdminRoute = matchesRoutes(pathname, ADMIN_ROUTES);

  // Only run on protected/admin routes
  if (!isProtected && !isAdminRoute) {
    return NextResponse.next();
  }

  const token = request.cookies.get('ws_token')?.value;

  // ── Not authenticated → redirect to /login ──
  if (!token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const payload = decodeJwt(token);

  // ── Token invalid/expired → redirect to /login ──
  if (!payload) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    const response = NextResponse.redirect(loginUrl);
    // Clear stale cookie
    response.cookies.delete('ws_token');
    return response;
  }

  // ── Authenticated but not admin trying to access /admin/* ──
  if (isAdminRoute && payload.role !== 'admin') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // ── All good — forward the request ──
  return NextResponse.next();
}

// ─── Route matcher ────────────────────────────────────────────────────────────
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/checkout/:path*',
    '/admin/:path*',
  ],
};
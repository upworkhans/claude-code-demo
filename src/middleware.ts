/**
 * Next.js Edge Middleware — enforces authentication and role-based routing.
 *
 * Rules:
 *  - /login           → redirect to role dashboard if already authenticated
 *  - /dashboard/**    → must be authenticated
 *  - /dashboard/super-admin/** → role must be super_admin
 *  - /dashboard/admin/**       → role must be admin or super_admin
 *  - /dashboard/customer/**    → role must be customer
 *  - /api/auth/**     → always public (NextAuth endpoints)
 *  - /api/**          → must be authenticated (per-route checks happen inside handlers)
 */
import { withAuth, NextRequestWithAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';
import type { UserRole } from '@/types';

export default withAuth(
  function middleware(request: NextRequestWithAuth) {
    const { pathname } = request.nextUrl;
    const token = request.nextauth.token;
    const role = token?.role as UserRole | undefined;

    // --- Redirect authenticated users away from /login ---
    if (pathname === '/login' && role) {
      const dest = getDashboardPath(role);
      return NextResponse.redirect(new URL(dest, request.url));
    }

    // --- Role-based path guards ---
    if (pathname.startsWith('/dashboard/super-admin') && role !== 'super_admin') {
      return NextResponse.redirect(new URL(getDashboardPath(role ?? 'customer'), request.url));
    }

    if (pathname.startsWith('/dashboard/admin') && role !== 'admin' && role !== 'super_admin') {
      return NextResponse.redirect(new URL(getDashboardPath(role ?? 'customer'), request.url));
    }

    if (pathname.startsWith('/dashboard/customer') && role !== 'customer') {
      return NextResponse.redirect(new URL(getDashboardPath(role ?? 'super_admin'), request.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      // Allow the middleware function above to run for all matched paths.
      // Unauthenticated users are redirected to /login by NextAuth automatically.
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;

        // Public routes — always authorized
        if (pathname === '/login' || pathname.startsWith('/api/auth')) {
          return true;
        }

        // Protected routes — require a valid JWT token
        return !!token;
      },
    },
    pages: {
      signIn: '/login',
    },
  }
);

export const config = {
  matcher: [
    '/login',
    '/dashboard/:path*',
    '/api/((?!auth).*)/:path*',
  ],
};

function getDashboardPath(role: UserRole): string {
  const paths: Record<UserRole, string> = {
    super_admin: '/dashboard/super-admin',
    admin: '/dashboard/admin',
    customer: '/dashboard/customer',
  };
  return paths[role] ?? '/dashboard';
}

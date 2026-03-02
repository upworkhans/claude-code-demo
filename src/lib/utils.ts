import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import type { UserRole } from '@/types';

/** Merge Tailwind classes without conflicts. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Format a UTC date string to a human-readable local date. */
export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/** Format a UTC date string to a human-readable local date+time. */
export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Return initials from a full name (up to 2 characters). */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

/** Get a human-readable label for a role slug. */
export function getRoleLabel(role: UserRole): string {
  const labels: Record<UserRole, string> = {
    super_admin: 'Super Admin',
    admin: 'Admin',
    customer: 'Customer',
  };
  return labels[role] ?? role;
}

/** Get the correct dashboard path for a role. */
export function getDashboardPath(role: UserRole): string {
  const paths: Record<UserRole, string> = {
    super_admin: '/dashboard/super-admin',
    admin: '/dashboard/admin',
    customer: '/dashboard/customer',
  };
  return paths[role] ?? '/dashboard';
}

// ----------------------------------------------------------------
// Server-side auth helpers for API route handlers
// ----------------------------------------------------------------

/** Retrieve the current session or return a 401 response. */
export async function requireAuth() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return {
      session: null,
      response: NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      ),
    };
  }
  return { session, response: null };
}

/**
 * Retrieve the current session, verify the user has one of the allowed roles,
 * and optionally check for a specific permission string.
 */
export async function requireRole(
  roles: UserRole[],
  permission?: string
) {
  const { session, response } = await requireAuth();
  if (!session) return { session: null, response };

  const hasRole = roles.includes(session.user.role);
  const hasPermission = permission
    ? session.user.permissions.includes(permission)
    : true;

  if (!hasRole || !hasPermission) {
    return {
      session: null,
      response: NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      ),
    };
  }

  return { session, response: null };
}

/** Parse the client's IP address from a Next.js request. */
export function getClientIp(request: Request): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    request.headers.get('x-real-ip') ??
    'unknown'
  );
}

/**
 * GET /api/permissions — list all available permissions (super_admin & admin)
 */
import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/utils';
import type { Permission, ApiResponse } from '@/types';

export async function GET() {
  const { session, response } = await requireRole(['super_admin', 'admin']);
  if (!session) return response!;

  const permissions = await query<Permission>(
    'SELECT id, name, label, description, module, created_at FROM permissions ORDER BY module, name'
  );

  return NextResponse.json<ApiResponse<Permission[]>>({
    success: true,
    data: permissions,
  });
}

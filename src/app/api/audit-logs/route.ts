/**
 * GET /api/audit-logs — paginated audit trail (super_admin + admins with audit.view)
 */
import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireRole } from '@/lib/utils';
import type { AuditLog, ApiResponse } from '@/types';

export async function GET(request: NextRequest) {
  const { session, response } = await requireRole(
    ['super_admin', 'admin'],
    undefined
  );
  if (!session) return response!;

  // Admins need explicit audit.view permission
  if (
    session.user.role === 'admin' &&
    !session.user.permissions.includes('audit.view')
  ) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Forbidden.' },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get('page') ?? 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') ?? 20)));
  const offset = (page - 1) * limit;
  const module = searchParams.get('module');

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (module) {
    conditions.push('al.module = ?');
    params.push(module);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const [logs, total] = await Promise.all([
    query<AuditLog>(
      `SELECT al.id, al.user_id, al.action, al.module, al.entity_id,
              al.details, al.ip_address, al.created_at,
              u.name AS user_name
         FROM audit_logs al
         LEFT JOIN users u ON u.id = al.user_id
        ${where}
        ORDER BY al.created_at DESC
        LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    ),
    queryOne<{ count: number }>(
      `SELECT COUNT(*) AS count FROM audit_logs al ${where}`,
      params
    ),
  ]);

  return NextResponse.json<ApiResponse<{ logs: AuditLog[]; total: number; page: number; limit: number }>>({
    success: true,
    data: { logs, total: total?.count ?? 0, page, limit },
  });
}

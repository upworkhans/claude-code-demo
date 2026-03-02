/**
 * GET  /api/admin/:id/permissions — get permissions assigned to an admin
 * PUT  /api/admin/:id/permissions — replace all permissions for an admin
 */
import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne, execute } from '@/lib/db';
import { requireRole, getClientIp } from '@/lib/utils';
import type { Permission, ApiResponse } from '@/types';

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { session, response } = await requireRole(['super_admin']);
  if (!session) return response!;

  const adminId = Number(params.id);
  if (isNaN(adminId)) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Invalid admin ID.' },
      { status: 400 }
    );
  }

  const admin = await queryOne<{ role: string }>(
    "SELECT role FROM users WHERE id = ? AND role = 'admin'",
    [adminId]
  );
  if (!admin) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Admin user not found.' },
      { status: 404 }
    );
  }

  const permissions = await query<Permission>(
    `SELECT p.id, p.name, p.label, p.description, p.module, p.created_at
       FROM admin_permissions ap
       JOIN permissions p ON p.id = ap.permission_id
      WHERE ap.admin_id = ?
      ORDER BY p.module, p.name`,
    [adminId]
  );

  return NextResponse.json<ApiResponse<Permission[]>>({ success: true, data: permissions });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { session, response } = await requireRole(['super_admin']);
  if (!session) return response!;

  const adminId = Number(params.id);
  if (isNaN(adminId)) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Invalid admin ID.' },
      { status: 400 }
    );
  }

  const admin = await queryOne<{ id: number }>(
    "SELECT id FROM users WHERE id = ? AND role = 'admin'",
    [adminId]
  );
  if (!admin) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Admin user not found.' },
      { status: 404 }
    );
  }

  const body = await request.json();
  const permissionIds: number[] = body.permission_ids ?? [];

  if (!Array.isArray(permissionIds)) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'permission_ids must be an array of numbers.' },
      { status: 400 }
    );
  }

  // Replace all permissions atomically
  await execute('DELETE FROM admin_permissions WHERE admin_id = ?', [adminId]);

  if (permissionIds.length > 0) {
    const placeholders = permissionIds.map(() => '(?, ?, ?)').join(', ');
    const values = permissionIds.flatMap((pid) => [adminId, pid, session.user.id]);
    await execute(
      `INSERT INTO admin_permissions (admin_id, permission_id, granted_by) VALUES ${placeholders}`,
      values
    );
  }

  // Audit log
  await execute(
    `INSERT INTO audit_logs (user_id, action, module, entity_id, details, ip_address)
     VALUES (?, 'admin.permissions.update', 'Permissions', ?, ?, ?)`,
    [
      session.user.id,
      adminId,
      JSON.stringify({ permission_ids: permissionIds }),
      getClientIp(request),
    ]
  );

  const updated = await query<Permission>(
    `SELECT p.id, p.name, p.label, p.description, p.module, p.created_at
       FROM admin_permissions ap
       JOIN permissions p ON p.id = ap.permission_id
      WHERE ap.admin_id = ?
      ORDER BY p.module, p.name`,
    [adminId]
  );

  return NextResponse.json<ApiResponse<Permission[]>>({
    success: true,
    data: updated,
    message: 'Permissions updated successfully.',
  });
}

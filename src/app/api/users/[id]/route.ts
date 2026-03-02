/**
 * GET    /api/users/:id  — get a single user
 * PATCH  /api/users/:id  — update user details
 * DELETE /api/users/:id  — deactivate / delete user
 */
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { queryOne, execute } from '@/lib/db';
import { requireAuth, requireRole, getClientIp } from '@/lib/utils';
import type { User, UserWithProfile, ApiResponse } from '@/types';

// ----------------------------------------------------------------
// GET /api/users/:id
// ----------------------------------------------------------------
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { session, response } = await requireAuth();
  if (!session) return response!;

  const targetId = Number(params.id);
  if (isNaN(targetId)) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Invalid user ID.' },
      { status: 400 }
    );
  }

  // Customers may only see their own record
  if (session.user.role === 'customer' && session.user.id !== targetId) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Forbidden.' },
      { status: 403 }
    );
  }

  const user = await queryOne<UserWithProfile>(
    `SELECT u.id, u.name, u.email, u.role, u.is_active, u.created_at, u.updated_at,
            cp.phone, cp.address, cp.city, cp.country, cp.avatar_url
       FROM users u
       LEFT JOIN customer_profiles cp ON cp.user_id = u.id
      WHERE u.id = ?`,
    [targetId]
  );

  if (!user) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'User not found.' },
      { status: 404 }
    );
  }

  return NextResponse.json<ApiResponse<UserWithProfile>>({ success: true, data: user });
}

// ----------------------------------------------------------------
// PATCH /api/users/:id
// ----------------------------------------------------------------
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { session, response } = await requireAuth();
  if (!session) return response!;

  const targetId = Number(params.id);
  if (isNaN(targetId)) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Invalid user ID.' },
      { status: 400 }
    );
  }

  // Customers can only update their own profile
  const isCustomerSelf =
    session.user.role === 'customer' && session.user.id === targetId;
  const isSuperAdmin = session.user.role === 'super_admin';
  const isAdminWithPermission =
    session.user.role === 'admin' &&
    session.user.permissions.includes('users.edit');

  if (!isCustomerSelf && !isSuperAdmin && !isAdminWithPermission) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Forbidden.' },
      { status: 403 }
    );
  }

  const existing = await queryOne<User>(
    'SELECT id, role FROM users WHERE id = ?',
    [targetId]
  );
  if (!existing) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'User not found.' },
      { status: 404 }
    );
  }

  const body = await request.json();
  const { name, email, password, is_active, role, phone, address, city, country } =
    body as Partial<{
      name: string;
      email: string;
      password: string;
      is_active: boolean;
      role: string;
      phone: string;
      address: string;
      city: string;
      country: string;
    }>;

  // Build the users UPDATE
  const userFields: string[] = [];
  const userValues: unknown[] = [];

  if (name?.trim()) {
    userFields.push('name = ?');
    userValues.push(name.trim());
  }
  if (email?.trim() && isSuperAdmin) {
    userFields.push('email = ?');
    userValues.push(email.toLowerCase().trim());
  }
  if (password && password.length >= 8 && (isSuperAdmin || isCustomerSelf)) {
    userFields.push('password = ?');
    userValues.push(await bcrypt.hash(password, 12));
  }
  if (typeof is_active === 'boolean' && isSuperAdmin) {
    userFields.push('is_active = ?');
    userValues.push(is_active ? 1 : 0);
  }
  if (role && isSuperAdmin) {
    const validRoles = ['super_admin', 'admin', 'customer'];
    if (validRoles.includes(role)) {
      userFields.push('role = ?');
      userValues.push(role);
    }
  }

  if (userFields.length) {
    userValues.push(targetId);
    await execute(
      `UPDATE users SET ${userFields.join(', ')} WHERE id = ?`,
      userValues
    );
  }

  // Update customer profile fields
  if (existing.role === 'customer' && (phone !== undefined || address !== undefined || city !== undefined || country !== undefined)) {
    const profileFields: string[] = [];
    const profileValues: unknown[] = [];

    if (phone !== undefined) { profileFields.push('phone = ?'); profileValues.push(phone); }
    if (address !== undefined) { profileFields.push('address = ?'); profileValues.push(address); }
    if (city !== undefined) { profileFields.push('city = ?'); profileValues.push(city); }
    if (country !== undefined) { profileFields.push('country = ?'); profileValues.push(country); }

    if (profileFields.length) {
      profileValues.push(targetId);
      await execute(
        `INSERT INTO customer_profiles (user_id) VALUES (?)
           ON DUPLICATE KEY UPDATE ${profileFields.join(', ')}`,
        [targetId, ...profileFields.map(() => null), ...profileValues.slice(0, profileFields.length)]
      );
      // Simpler upsert
      await execute(
        `UPDATE customer_profiles SET ${profileFields.join(', ')} WHERE user_id = ?`,
        [...profileValues.slice(0, profileFields.length), targetId]
      );
    }
  }

  // Audit log
  await execute(
    `INSERT INTO audit_logs (user_id, action, module, entity_id, ip_address)
     VALUES (?, 'user.update', 'Users', ?, ?)`,
    [session.user.id, targetId, getClientIp(request)]
  );

  const updated = await queryOne<User>(
    'SELECT id, name, email, role, is_active, created_at, updated_at FROM users WHERE id = ?',
    [targetId]
  );

  return NextResponse.json<ApiResponse<User>>({
    success: true,
    data: updated!,
    message: 'User updated successfully.',
  });
}

// ----------------------------------------------------------------
// DELETE /api/users/:id
// ----------------------------------------------------------------
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { session, response } = await requireRole(['super_admin']);
  if (!session) return response!;

  const targetId = Number(params.id);
  if (isNaN(targetId)) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Invalid user ID.' },
      { status: 400 }
    );
  }

  if (targetId === session.user.id) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'You cannot delete your own account.' },
      { status: 400 }
    );
  }

  const existing = await queryOne('SELECT id FROM users WHERE id = ?', [targetId]);
  if (!existing) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'User not found.' },
      { status: 404 }
    );
  }

  await execute('DELETE FROM users WHERE id = ?', [targetId]);

  await execute(
    `INSERT INTO audit_logs (user_id, action, module, entity_id, ip_address)
     VALUES (?, 'user.delete', 'Users', ?, ?)`,
    [session.user.id, targetId, getClientIp(request)]
  );

  return NextResponse.json<ApiResponse<{ id: number }>>({
    success: true,
    data: { id: targetId },
    message: 'User deleted successfully.',
  });
}

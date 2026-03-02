/**
 * GET  /api/users  — list all users (super_admin only)
 * POST /api/users  — create a new user (super_admin only)
 */
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query, queryOne, execute } from '@/lib/db';
import { requireRole, getClientIp } from '@/lib/utils';
import type { User, ApiResponse } from '@/types';

export async function GET(request: NextRequest) {
  const { session, response } = await requireRole(['super_admin']);
  if (!session) return response!;

  const { searchParams } = new URL(request.url);
  const role = searchParams.get('role');
  const search = searchParams.get('search') ?? '';
  const page = Math.max(1, Number(searchParams.get('page') ?? 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') ?? 20)));
  const offset = (page - 1) * limit;

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (role) {
    conditions.push('u.role = ?');
    params.push(role);
  }
  if (search) {
    conditions.push('(u.name LIKE ? OR u.email LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const [users, total] = await Promise.all([
    query<User>(
      `SELECT u.id, u.name, u.email, u.role, u.is_active, u.created_at, u.updated_at
         FROM users u
        ${where}
        ORDER BY u.created_at DESC
        LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    ),
    queryOne<{ count: number }>(
      `SELECT COUNT(*) AS count FROM users u ${where}`,
      params
    ),
  ]);

  return NextResponse.json<ApiResponse<{ users: User[]; total: number; page: number; limit: number }>>({
    success: true,
    data: { users, total: total?.count ?? 0, page, limit },
  });
}

export async function POST(request: NextRequest) {
  const { session, response } = await requireRole(['super_admin']);
  if (!session) return response!;

  const body = await request.json();
  const { name, email, password, role } = body as {
    name: string;
    email: string;
    password: string;
    role: string;
  };

  if (!name?.trim() || !email?.trim() || !password || !role) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'name, email, password, and role are required.' },
      { status: 400 }
    );
  }

  const validRoles = ['super_admin', 'admin', 'customer'];
  if (!validRoles.includes(role)) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Invalid role. Must be super_admin, admin, or customer.' },
      { status: 400 }
    );
  }

  if (password.length < 8) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Password must be at least 8 characters.' },
      { status: 400 }
    );
  }

  const existing = await queryOne('SELECT id FROM users WHERE email = ?', [
    email.toLowerCase().trim(),
  ]);
  if (existing) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'A user with this email already exists.' },
      { status: 409 }
    );
  }

  const hashed = await bcrypt.hash(password, 12);
  const { insertId } = await execute(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    [name.trim(), email.toLowerCase().trim(), hashed, role]
  );

  // If customer, create an empty profile record
  if (role === 'customer') {
    await execute('INSERT INTO customer_profiles (user_id) VALUES (?)', [insertId]);
  }

  // Audit log
  await execute(
    `INSERT INTO audit_logs (user_id, action, module, entity_id, ip_address)
     VALUES (?, 'user.create', 'Users', ?, ?)`,
    [session.user.id, insertId, getClientIp(request)]
  );

  const created = await queryOne<User>(
    'SELECT id, name, email, role, is_active, created_at, updated_at FROM users WHERE id = ?',
    [insertId]
  );

  return NextResponse.json<ApiResponse<User>>(
    { success: true, data: created!, message: 'User created successfully.' },
    { status: 201 }
  );
}

/**
 * GET /api/dashboard/stats — aggregated stats for admin dashboards.
 * Accessible by super_admin and admin (with appropriate permission).
 */
import { NextResponse } from 'next/server';
import { queryOne } from '@/lib/db';
import { requireRole } from '@/lib/utils';
import type { DashboardStats, ApiResponse } from '@/types';

export async function GET() {
  const { session, response } = await requireRole(['super_admin', 'admin']);
  if (!session) return response!;

  const stats = await queryOne<{
    totalUsers: number;
    totalAdmins: number;
    totalCustomers: number;
    activeUsers: number;
  }>(
    `SELECT
       COUNT(*)                                          AS totalUsers,
       SUM(role IN ('super_admin', 'admin'))             AS totalAdmins,
       SUM(role = 'customer')                            AS totalCustomers,
       SUM(is_active = 1)                               AS activeUsers
     FROM users`
  );

  // Recent logins in last 24 hours via audit_logs
  const recent = await queryOne<{ recentLogins: number }>(
    `SELECT COUNT(*) AS recentLogins
       FROM audit_logs
      WHERE action = 'user.login'
        AND created_at >= NOW() - INTERVAL 24 HOUR`
  );

  const data: DashboardStats = {
    totalUsers: stats?.totalUsers ?? 0,
    totalAdmins: stats?.totalAdmins ?? 0,
    totalCustomers: stats?.totalCustomers ?? 0,
    activeUsers: stats?.activeUsers ?? 0,
    recentLogins: recent?.recentLogins ?? 0,
  };

  return NextResponse.json<ApiResponse<DashboardStats>>({ success: true, data });
}

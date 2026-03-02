import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { queryOne } from '@/lib/db';
import { Header } from '@/components/dashboard/Header';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { RecentUsersTable } from '@/components/dashboard/RecentUsersTable';
import { Users, UserCheck, ShieldCheck, Activity, TrendingUp } from 'lucide-react';
import type { User } from '@/types';

async function getStats() {
  const stats = await queryOne<{
    totalUsers: number;
    totalAdmins: number;
    totalCustomers: number;
    activeUsers: number;
    superAdmins: number;
  }>(
    `SELECT
       COUNT(*)                              AS totalUsers,
       SUM(role IN ('admin','super_admin'))  AS totalAdmins,
       SUM(role = 'customer')               AS totalCustomers,
       SUM(is_active = 1)                   AS activeUsers,
       SUM(role = 'super_admin')            AS superAdmins
     FROM users`
  );
  return stats;
}

async function getRecentUsers() {
  const { query } = await import('@/lib/db');
  return query<User>(
    `SELECT id, name, email, role, is_active, created_at
       FROM users
      ORDER BY created_at DESC
      LIMIT 5`
  );
}

export default async function SuperAdminDashboard() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'super_admin') redirect('/dashboard');

  const [stats, recentUsers] = await Promise.all([getStats(), getRecentUsers()]);

  return (
    <div className="flex flex-col flex-1 overflow-y-auto">
      <Header title="Super Admin Dashboard" />

      <main className="flex-1 p-6 space-y-6">
        {/* Welcome banner */}
        <div className="rounded-xl bg-gradient-to-r from-primary-600 to-primary-800 p-6 text-white">
          <h2 className="text-2xl font-bold">
            Welcome back, {session.user.name}!
          </h2>
          <p className="text-primary-200 mt-1">
            You have full access to all platform features.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatsCard
            title="Total Users"
            value={stats?.totalUsers ?? 0}
            description="All registered accounts"
            icon={Users}
            iconColor="text-primary-600"
            iconBg="bg-primary-50"
          />
          <StatsCard
            title="Active Users"
            value={stats?.activeUsers ?? 0}
            description="Currently active accounts"
            icon={UserCheck}
            iconColor="text-green-600"
            iconBg="bg-green-50"
          />
          <StatsCard
            title="Admins"
            value={stats?.totalAdmins ?? 0}
            description="Admin & super admin users"
            icon={ShieldCheck}
            iconColor="text-purple-600"
            iconBg="bg-purple-50"
          />
          <StatsCard
            title="Customers"
            value={stats?.totalCustomers ?? 0}
            description="Customer accounts"
            icon={TrendingUp}
            iconColor="text-blue-600"
            iconBg="bg-blue-50"
          />
        </div>

        {/* Recent Users */}
        <div className="card">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary-500" />
              Recently Joined Users
            </h3>
            <a href="/dashboard/super-admin/users" className="text-sm text-primary-600 hover:underline font-medium">
              View all
            </a>
          </div>
          <RecentUsersTable users={recentUsers} />
        </div>
      </main>
    </div>
  );
}

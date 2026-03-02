import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { queryOne } from '@/lib/db';
import { Header } from '@/components/dashboard/Header';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { FileText, Download, Users, UserCheck, TrendingUp } from 'lucide-react';

export default async function AdminReportsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user || !['admin', 'super_admin'].includes(session.user.role)) {
    redirect('/dashboard');
  }

  if (!session.user.permissions.includes('reports.view')) {
    redirect('/dashboard/admin');
  }

  const canExport = session.user.permissions.includes('reports.export');

  const stats = await queryOne<{
    totalUsers: number;
    activeUsers: number;
    totalCustomers: number;
    newThisMonth: number;
  }>(
    `SELECT
       COUNT(*)                              AS totalUsers,
       SUM(is_active = 1)                   AS activeUsers,
       SUM(role = 'customer')               AS totalCustomers,
       SUM(created_at >= DATE_FORMAT(NOW(), '%Y-%m-01')) AS newThisMonth
     FROM users`
  );

  return (
    <div className="flex flex-col flex-1 overflow-y-auto">
      <Header title="Reports" />
      <main className="flex-1 p-6 space-y-6">

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <FileText className="w-4 h-4" />
            <span>Analytics overview for the current period</span>
          </div>
          {canExport && (
            <button className="btn-primary text-sm">
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          )}
        </div>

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
            description="Currently active"
            icon={UserCheck}
            iconColor="text-green-600"
            iconBg="bg-green-50"
          />
          <StatsCard
            title="Customers"
            value={stats?.totalCustomers ?? 0}
            description="Customer accounts"
            icon={TrendingUp}
            iconColor="text-blue-600"
            iconBg="bg-blue-50"
          />
          <StatsCard
            title="New This Month"
            value={stats?.newThisMonth ?? 0}
            description="Joined this month"
            icon={TrendingUp}
            iconColor="text-purple-600"
            iconBg="bg-purple-50"
          />
        </div>

        <div className="card p-8 text-center text-gray-400">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="font-medium text-gray-600">Charts & Graphs</p>
          <p className="text-sm mt-1">
            Integrate a charting library (e.g. Recharts, Chart.js) here for visual analytics.
          </p>
        </div>
      </main>
    </div>
  );
}

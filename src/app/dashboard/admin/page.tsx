import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { queryOne } from '@/lib/db';
import { Header } from '@/components/dashboard/Header';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Users, UserCheck, FileText, ShieldCheck } from 'lucide-react';

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);

  if (!session?.user || !['admin', 'super_admin'].includes(session.user.role)) {
    redirect('/dashboard');
  }

  const permissions = session.user.permissions;

  // Only fetch stats that the admin has access to
  const canViewUsers = permissions.includes('users.view');
  const canViewCustomers = permissions.includes('customers.view');
  const canViewReports = permissions.includes('reports.view');

  const stats = await queryOne<{
    totalCustomers: number;
    activeCustomers: number;
    totalUsers: number;
  }>(
    `SELECT
       SUM(role = 'customer')                AS totalCustomers,
       SUM(role = 'customer' AND is_active)  AS activeCustomers,
       COUNT(*)                              AS totalUsers
     FROM users`
  );

  return (
    <div className="flex flex-col flex-1 overflow-y-auto">
      <Header title="Admin Dashboard" />
      <main className="flex-1 p-6 space-y-6">

        {/* Welcome banner */}
        <div className="rounded-xl bg-gradient-to-r from-blue-600 to-blue-800 p-6 text-white">
          <h2 className="text-2xl font-bold">Welcome, {session.user.name}!</h2>
          <p className="text-blue-200 mt-1">
            You have {permissions.length} permission{permissions.length !== 1 ? 's' : ''} assigned.
          </p>
        </div>

        {/* Stats — only show cards the admin can see */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {canViewCustomers && (
            <StatsCard
              title="Total Customers"
              value={stats?.totalCustomers ?? 0}
              description="Registered customer accounts"
              icon={Users}
              iconColor="text-blue-600"
              iconBg="bg-blue-50"
            />
          )}
          {canViewCustomers && (
            <StatsCard
              title="Active Customers"
              value={stats?.activeCustomers ?? 0}
              description="Currently active accounts"
              icon={UserCheck}
              iconColor="text-green-600"
              iconBg="bg-green-50"
            />
          )}
          {canViewReports && (
            <StatsCard
              title="Reports"
              value="Available"
              description="View analytics and reports"
              icon={FileText}
              iconColor="text-purple-600"
              iconBg="bg-purple-50"
            />
          )}
          {!canViewCustomers && !canViewReports && (
            <div className="col-span-full card p-8 text-center text-gray-400">
              <ShieldCheck className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="font-medium">Limited access</p>
              <p className="text-sm mt-1">Contact your Super Admin to assign more permissions.</p>
            </div>
          )}
        </div>

        {/* Permissions overview */}
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-primary-500" />
              Your Assigned Permissions
            </h3>
          </div>
          <div className="p-6">
            {permissions.length === 0 ? (
              <p className="text-sm text-gray-500">No permissions assigned yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {permissions.map((perm) => (
                  <span
                    key={perm}
                    className="badge bg-blue-100 text-blue-700 border border-blue-200 font-mono text-xs font-medium"
                  >
                    {perm}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

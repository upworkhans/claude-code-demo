import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';
import { Header } from '@/components/dashboard/Header';
import { formatDateTime } from '@/lib/utils';
import { ClipboardList } from 'lucide-react';
import type { AuditLog } from '@/types';

export default async function AdminAuditLogsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user || !['admin', 'super_admin'].includes(session.user.role)) {
    redirect('/dashboard');
  }

  if (!session.user.permissions.includes('audit.view')) {
    redirect('/dashboard/admin');
  }

  const logs = await query<AuditLog & { user_name: string | null }>(
    `SELECT al.id, al.action, al.module, al.ip_address, al.created_at,
            u.name AS user_name
       FROM audit_logs al
       LEFT JOIN users u ON u.id = al.user_id
      ORDER BY al.created_at DESC
      LIMIT 30`
  );

  return (
    <div className="flex flex-col flex-1 overflow-y-auto">
      <Header title="Audit Logs" />
      <main className="flex-1 p-6">
        <div className="card">
          <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-100">
            <ClipboardList className="w-5 h-5 text-primary-500" />
            <h2 className="font-semibold text-gray-900">Recent Activity</h2>
          </div>

          {logs.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-400 text-sm">No logs available.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    <th className="text-left px-6 py-3 font-medium text-gray-500">Action</th>
                    <th className="text-left px-6 py-3 font-medium text-gray-500">Module</th>
                    <th className="text-left px-6 py-3 font-medium text-gray-500">User</th>
                    <th className="text-left px-6 py-3 font-medium text-gray-500">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50/50">
                      <td className="px-6 py-3.5">
                        <span className="badge font-mono text-xs bg-gray-100 text-gray-700">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-gray-600">{log.module ?? '—'}</td>
                      <td className="px-6 py-3.5 font-medium text-gray-900">
                        {log.user_name ?? 'System'}
                      </td>
                      <td className="px-6 py-3.5 text-gray-500">
                        {formatDateTime(log.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

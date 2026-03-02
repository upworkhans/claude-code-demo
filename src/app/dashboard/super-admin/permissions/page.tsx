import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';
import { Header } from '@/components/dashboard/Header';
import { ShieldCheck } from 'lucide-react';
import type { Permission, User } from '@/types';

export default async function PermissionsPage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'super_admin') redirect('/dashboard');

  const [permissions, admins] = await Promise.all([
    query<Permission>(
      'SELECT id, name, label, description, module FROM permissions ORDER BY module, name'
    ),
    query<User & { permission_count: number }>(
      `SELECT u.id, u.name, u.email, COUNT(ap.id) AS permission_count
         FROM users u
         LEFT JOIN admin_permissions ap ON ap.admin_id = u.id
        WHERE u.role = 'admin'
        GROUP BY u.id
        ORDER BY u.name`
    ),
  ]);

  // Group permissions by module
  const byModule: Record<string, Permission[]> = {};
  for (const p of permissions) {
    if (!byModule[p.module]) byModule[p.module] = [];
    byModule[p.module].push(p);
  }

  return (
    <div className="flex flex-col flex-1 overflow-y-auto">
      <Header title="Permissions Management" />
      <main className="flex-1 p-6 space-y-6">

        {/* Permissions by module */}
        <div className="card">
          <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-100">
            <ShieldCheck className="w-5 h-5 text-primary-500" />
            <h2 className="font-semibold text-gray-900">Available Permissions</h2>
          </div>
          <div className="p-6 grid gap-4">
            {Object.entries(byModule).map(([module, perms]) => (
              <div key={module}>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  {module}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {perms.map((p) => (
                    <div key={p.id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 border border-gray-100">
                      <div className="w-2 h-2 rounded-full bg-primary-400 mt-1.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{p.label}</p>
                        <p className="text-xs text-gray-500 font-mono mt-0.5">{p.name}</p>
                        {p.description && (
                          <p className="text-xs text-gray-400 mt-1">{p.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Admin permission assignment overview */}
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Admin Permission Summary</h2>
            <p className="text-sm text-gray-500 mt-1">
              Use the API <code className="font-mono text-xs bg-gray-100 px-1 py-0.5 rounded">PUT /api/admin/:id/permissions</code> to assign permissions.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Admin</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Email</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Assigned Permissions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {admins.map((admin) => (
                  <tr key={admin.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-3.5 font-medium text-gray-900">{admin.name}</td>
                    <td className="px-6 py-3.5 text-gray-600">{admin.email}</td>
                    <td className="px-6 py-3.5">
                      <span className={`badge font-medium ${
                        admin.permission_count > 0
                          ? 'bg-blue-100 text-blue-700 border border-blue-200'
                          : 'bg-gray-100 text-gray-500 border border-gray-200'
                      }`}>
                        {admin.permission_count} permission{admin.permission_count !== 1 ? 's' : ''}
                      </span>
                    </td>
                  </tr>
                ))}
                {admins.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-6 py-10 text-center text-gray-400">
                      No admin users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

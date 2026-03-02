import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';
import { Header } from '@/components/dashboard/Header';
import { formatDate } from '@/lib/utils';
import { User } from 'lucide-react';

interface CustomerRow {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  city: string | null;
  country: string | null;
  is_active: boolean;
  created_at: string;
}

export default async function AdminCustomersPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user || !['admin', 'super_admin'].includes(session.user.role)) {
    redirect('/dashboard');
  }

  if (!session.user.permissions.includes('customers.view')) {
    redirect('/dashboard/admin');
  }

  const customers = await query<CustomerRow>(
    `SELECT u.id, u.name, u.email, u.is_active, u.created_at,
            cp.phone, cp.city, cp.country
       FROM users u
       LEFT JOIN customer_profiles cp ON cp.user_id = u.id
      WHERE u.role = 'customer'
      ORDER BY u.created_at DESC`
  );

  const canEdit = session.user.permissions.includes('customers.edit');

  return (
    <div className="flex flex-col flex-1 overflow-y-auto">
      <Header title="Customers" />
      <main className="flex-1 p-6">
        <div className="card">
          <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-100">
            <User className="w-5 h-5 text-primary-500" />
            <h2 className="font-semibold text-gray-900">
              Customers ({customers.length})
            </h2>
          </div>

          {customers.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-400 text-sm">
              No customers found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    <th className="text-left px-6 py-3 font-medium text-gray-500">Name</th>
                    <th className="text-left px-6 py-3 font-medium text-gray-500">Email</th>
                    <th className="text-left px-6 py-3 font-medium text-gray-500">Phone</th>
                    <th className="text-left px-6 py-3 font-medium text-gray-500">Location</th>
                    <th className="text-left px-6 py-3 font-medium text-gray-500">Status</th>
                    <th className="text-left px-6 py-3 font-medium text-gray-500">Joined</th>
                    {canEdit && (
                      <th className="text-right px-6 py-3 font-medium text-gray-500">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {customers.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-xs font-semibold">
                            {c.name.slice(0, 2).toUpperCase()}
                          </div>
                          <span className="font-medium text-gray-900">{c.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-gray-600">{c.email}</td>
                      <td className="px-6 py-3.5 text-gray-600">{c.phone ?? '—'}</td>
                      <td className="px-6 py-3.5 text-gray-600">
                        {[c.city, c.country].filter(Boolean).join(', ') || '—'}
                      </td>
                      <td className="px-6 py-3.5">
                        <span className={`badge font-medium ${c.is_active ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-gray-100 text-gray-500 border border-gray-200'}`}>
                          {c.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-gray-500">
                        {formatDate(c.created_at)}
                      </td>
                      {canEdit && (
                        <td className="px-6 py-3.5 text-right">
                          <button className="text-xs btn-secondary py-1 px-2.5">
                            Edit
                          </button>
                        </td>
                      )}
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

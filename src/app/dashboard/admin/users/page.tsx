import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';
import { Header } from '@/components/dashboard/Header';
import { UsersTable } from '@/components/dashboard/UsersTable';
import { Users } from 'lucide-react';
import type { User } from '@/types';

export default async function AdminUsersPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user || !['admin', 'super_admin'].includes(session.user.role)) {
    redirect('/dashboard');
  }

  if (!session.user.permissions.includes('users.view')) {
    redirect('/dashboard/admin');
  }

  const users = await query<User>(
    `SELECT id, name, email, role, is_active, created_at, updated_at
       FROM users
      ORDER BY created_at DESC`
  );

  const canEdit = session.user.permissions.includes('users.edit');

  return (
    <div className="flex flex-col flex-1 overflow-y-auto">
      <Header title="Users" />
      <main className="flex-1 p-6">
        <div className="card">
          <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-100">
            <Users className="w-5 h-5 text-primary-500" />
            <h2 className="font-semibold text-gray-900">Users ({users.length})</h2>
          </div>
          <UsersTable users={users} showActions={canEdit} />
        </div>
      </main>
    </div>
  );
}

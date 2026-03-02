import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';
import { Header } from '@/components/dashboard/Header';
import { UsersTable } from '@/components/dashboard/UsersTable';
import { Users } from 'lucide-react';
import type { User } from '@/types';

export default async function ManageUsersPage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'super_admin') redirect('/dashboard');

  const users = await query<User>(
    `SELECT id, name, email, role, is_active, created_at, updated_at
       FROM users
      ORDER BY created_at DESC`
  );

  return (
    <div className="flex flex-col flex-1 overflow-y-auto">
      <Header title="Manage Users" />
      <main className="flex-1 p-6">
        <div className="card">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary-500" />
              All Users ({users.length})
            </h2>
          </div>
          <UsersTable users={users} showActions />
        </div>
      </main>
    </div>
  );
}

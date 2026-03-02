import { formatDate } from '@/lib/utils';
import { RoleBadge } from './RoleBadge';
import type { User, UserRole } from '@/types';

interface RecentUsersTableProps {
  users: User[];
}

export function RecentUsersTable({ users }: RecentUsersTableProps) {
  if (users.length === 0) {
    return (
      <div className="px-6 py-10 text-center text-gray-400 text-sm">
        No users found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100 bg-gray-50/50">
            <th className="text-left px-6 py-3 font-medium text-gray-500">Name</th>
            <th className="text-left px-6 py-3 font-medium text-gray-500">Email</th>
            <th className="text-left px-6 py-3 font-medium text-gray-500">Role</th>
            <th className="text-left px-6 py-3 font-medium text-gray-500">Status</th>
            <th className="text-left px-6 py-3 font-medium text-gray-500">Joined</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {users.map((user) => (
            <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
              <td className="px-6 py-3.5 font-medium text-gray-900">{user.name}</td>
              <td className="px-6 py-3.5 text-gray-600">{user.email}</td>
              <td className="px-6 py-3.5">
                <RoleBadge role={user.role as UserRole} />
              </td>
              <td className="px-6 py-3.5">
                <span
                  className={`badge font-medium ${
                    user.is_active
                      ? 'bg-green-100 text-green-700 border border-green-200'
                      : 'bg-gray-100 text-gray-500 border border-gray-200'
                  }`}
                >
                  {user.is_active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="px-6 py-3.5 text-gray-500">
                {formatDate(user.created_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

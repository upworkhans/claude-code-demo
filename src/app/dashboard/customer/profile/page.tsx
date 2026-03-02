import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { queryOne } from '@/lib/db';
import { Header } from '@/components/dashboard/Header';
import { CustomerProfileForm } from '@/components/dashboard/CustomerProfileForm';

interface CustomerData {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
}

export default async function CustomerProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session?.user || session.user.role !== 'customer') {
    redirect('/dashboard');
  }

  const customer = await queryOne<CustomerData>(
    `SELECT u.id, u.name, u.email,
            cp.phone, cp.address, cp.city, cp.country
       FROM users u
       LEFT JOIN customer_profiles cp ON cp.user_id = u.id
      WHERE u.id = ?`,
    [session.user.id]
  );

  return (
    <div className="flex flex-col flex-1 overflow-y-auto">
      <Header title="My Profile" />
      <main className="flex-1 p-6 max-w-2xl">
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Edit Profile</h2>
            <p className="text-sm text-gray-500 mt-1">
              Update your personal information below.
            </p>
          </div>
          <div className="p-6">
            <CustomerProfileForm customer={customer!} userId={session.user.id} />
          </div>
        </div>
      </main>
    </div>
  );
}

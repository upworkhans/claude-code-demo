import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { queryOne } from '@/lib/db';
import { Header } from '@/components/dashboard/Header';
import { formatDate } from '@/lib/utils';
import { User, Mail, Phone, MapPin, Calendar, CheckCircle } from 'lucide-react';

interface CustomerData {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  created_at: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
}

export default async function CustomerDashboard() {
  const session = await getServerSession(authOptions);

  if (!session?.user || session.user.role !== 'customer') {
    redirect('/dashboard');
  }

  const customer = await queryOne<CustomerData>(
    `SELECT u.id, u.name, u.email, u.is_active, u.created_at,
            cp.phone, cp.address, cp.city, cp.country
       FROM users u
       LEFT JOIN customer_profiles cp ON cp.user_id = u.id
      WHERE u.id = ?`,
    [session.user.id]
  );

  return (
    <div className="flex flex-col flex-1 overflow-y-auto">
      <Header title="My Dashboard" />
      <main className="flex-1 p-6 space-y-6">

        {/* Welcome banner */}
        <div className="rounded-xl bg-gradient-to-r from-green-600 to-teal-700 p-6 text-white">
          <h2 className="text-2xl font-bold">Hello, {session.user.name}!</h2>
          <p className="text-green-200 mt-1">
            Welcome to your personal dashboard. Here you can view your account details.
          </p>
        </div>

        {/* Profile card */}
        <div className="card">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <User className="w-4 h-4 text-primary-500" />
              Account Overview
            </h3>
            <a
              href="/dashboard/customer/profile"
              className="text-sm text-primary-600 hover:underline font-medium"
            >
              Edit Profile
            </a>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Account details */}
            <div className="space-y-4">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Account Details
              </h4>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-semibold flex-shrink-0">
                  {customer?.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{customer?.name}</p>
                  <p className="text-xs text-gray-500">Customer Account</p>
                </div>
              </div>

              <InfoRow icon={Mail} label="Email" value={customer?.email} />
              <InfoRow icon={Phone} label="Phone" value={customer?.phone} />
              <InfoRow
                icon={MapPin}
                label="Location"
                value={
                  [customer?.city, customer?.country].filter(Boolean).join(', ') || null
                }
              />
              <InfoRow
                icon={Calendar}
                label="Member Since"
                value={customer?.created_at ? formatDate(customer.created_at) : null}
              />
            </div>

            {/* Status panel */}
            <div className="space-y-4">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Account Status
              </h4>
              <div className="rounded-xl bg-green-50 border border-green-200 p-5 flex items-start gap-4">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-green-800">Account Active</p>
                  <p className="text-sm text-green-600 mt-1">
                    Your account is in good standing.
                  </p>
                </div>
              </div>

              {/* Quick info */}
              <div className="rounded-xl bg-gray-50 border border-gray-200 p-5">
                <p className="text-sm text-gray-600">
                  This is your personal dashboard. You can view and update your profile
                  information. For any issues, contact support.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="w-4 h-4 text-gray-400 flex-shrink-0" />
      <div className="min-w-0">
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-sm font-medium text-gray-900 truncate">
          {value ?? <span className="text-gray-400 italic">Not set</span>}
        </p>
      </div>
    </div>
  );
}

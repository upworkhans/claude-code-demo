import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { Header } from '@/components/dashboard/Header';
import { Settings, Database, Shield, Bell } from 'lucide-react';

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'super_admin') redirect('/dashboard');

  const sections = [
    {
      icon: Database,
      title: 'Database',
      description: 'Connection settings and performance tuning.',
      items: ['Connection Pool Size', 'Query Timeout', 'Slow Query Threshold'],
    },
    {
      icon: Shield,
      title: 'Security',
      description: 'Authentication, sessions, and access controls.',
      items: ['Session Duration', 'Password Policy', 'Two-Factor Auth', 'IP Allowlist'],
    },
    {
      icon: Bell,
      title: 'Notifications',
      description: 'Email and system notification preferences.',
      items: ['Admin Alerts', 'New User Notifications', 'Audit Log Emails'],
    },
  ];

  return (
    <div className="flex flex-col flex-1 overflow-y-auto">
      <Header title="Settings" />
      <main className="flex-1 p-6 space-y-6">
        <div className="flex items-center gap-2 text-gray-500 text-sm">
          <Settings className="w-4 h-4" />
          <span>System-wide configuration settings for Super Admins</span>
        </div>

        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <div key={section.title} className="card">
              <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
                <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{section.title}</h3>
                  <p className="text-sm text-gray-500">{section.description}</p>
                </div>
              </div>
              <div className="divide-y divide-gray-100">
                {section.items.map((item) => (
                  <div key={item} className="flex items-center justify-between px-6 py-4">
                    <span className="text-sm text-gray-700">{item}</span>
                    <button className="btn-secondary text-xs py-1.5 px-3">
                      Configure
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </main>
    </div>
  );
}

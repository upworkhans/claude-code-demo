import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { getDashboardPath } from '@/lib/utils';
import { LoginForm } from '@/components/auth/LoginForm';
import type { UserRole } from '@/types';

export const metadata = { title: 'Login — Dashboard' };

export default async function LoginPage() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect(getDashboardPath(session.user.role as UserRole));
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900 via-primary-700 to-primary-500 p-4">
      <div className="w-full max-w-md">
        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur mb-4">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white">Welcome Back</h1>
          <p className="text-primary-200 mt-1">Sign in to your dashboard</p>
        </div>

        {/* Login Card */}
        <div className="card p-8">
          <LoginForm />
        </div>

        {/* Demo credentials hint */}
        <div className="mt-6 p-4 rounded-xl bg-white/10 backdrop-blur text-primary-100 text-sm">
          <p className="font-semibold text-white mb-2">Demo Credentials</p>
          <div className="space-y-1">
            <p><span className="text-primary-300">Super Admin:</span> super_admin@example.com</p>
            <p><span className="text-primary-300">Admin:</span> admin@example.com</p>
            <p><span className="text-primary-300">Customer:</span> customer@example.com</p>
            <p className="mt-2 text-primary-300">Password for all: <span className="text-white font-mono">Password@123</span></p>
          </div>
        </div>
      </div>
    </main>
  );
}

import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getDashboardPath } from '@/lib/utils';
import type { UserRole } from '@/types';

export default async function HomePage() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect(getDashboardPath(session.user.role as UserRole));
  }

  redirect('/login');
}

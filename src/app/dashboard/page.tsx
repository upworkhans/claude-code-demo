import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { getDashboardPath } from '@/lib/utils';
import type { UserRole } from '@/types';

/** /dashboard → redirect to the role-specific dashboard */
export default async function DashboardIndexPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect('/login');
  }

  redirect(getDashboardPath(session.user.role as UserRole));
}

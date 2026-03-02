import { cn, getRoleLabel } from '@/lib/utils';
import type { UserRole } from '@/types';

const colors: Record<UserRole, string> = {
  super_admin: 'bg-purple-100 text-purple-700 border border-purple-200',
  admin: 'bg-blue-100 text-blue-700 border border-blue-200',
  customer: 'bg-green-100 text-green-700 border border-green-200',
};

interface RoleBadgeProps {
  role: UserRole;
  className?: string;
}

export function RoleBadge({ role, className }: RoleBadgeProps) {
  return (
    <span className={cn('badge font-medium', colors[role], className)}>
      {getRoleLabel(role)}
    </span>
  );
}

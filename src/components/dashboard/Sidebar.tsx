'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  FileText,
  Settings,
  ClipboardList,
  User,
  ChevronRight,
} from 'lucide-react';
import { cn, getRoleLabel } from '@/lib/utils';
import type { UserRole, NavItem } from '@/types';

const NAV_ITEMS: NavItem[] = [
  // Super Admin
  {
    label: 'Overview',
    href: '/dashboard/super-admin',
    icon: 'LayoutDashboard',
    roles: ['super_admin'],
  },
  {
    label: 'Manage Users',
    href: '/dashboard/super-admin/users',
    icon: 'Users',
    roles: ['super_admin'],
  },
  {
    label: 'Permissions',
    href: '/dashboard/super-admin/permissions',
    icon: 'ShieldCheck',
    roles: ['super_admin'],
  },
  {
    label: 'Audit Logs',
    href: '/dashboard/super-admin/audit-logs',
    icon: 'ClipboardList',
    roles: ['super_admin'],
  },
  {
    label: 'Settings',
    href: '/dashboard/super-admin/settings',
    icon: 'Settings',
    roles: ['super_admin'],
  },

  // Admin
  {
    label: 'Overview',
    href: '/dashboard/admin',
    icon: 'LayoutDashboard',
    roles: ['admin'],
  },
  {
    label: 'Users',
    href: '/dashboard/admin/users',
    icon: 'Users',
    roles: ['admin'],
    permission: 'users.view',
  },
  {
    label: 'Customers',
    href: '/dashboard/admin/customers',
    icon: 'User',
    roles: ['admin'],
    permission: 'customers.view',
  },
  {
    label: 'Reports',
    href: '/dashboard/admin/reports',
    icon: 'FileText',
    roles: ['admin'],
    permission: 'reports.view',
  },
  {
    label: 'Audit Logs',
    href: '/dashboard/admin/audit-logs',
    icon: 'ClipboardList',
    roles: ['admin'],
    permission: 'audit.view',
  },

  // Customer
  {
    label: 'My Dashboard',
    href: '/dashboard/customer',
    icon: 'LayoutDashboard',
    roles: ['customer'],
  },
  {
    label: 'My Profile',
    href: '/dashboard/customer/profile',
    icon: 'User',
    roles: ['customer'],
  },
];

const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard,
  Users,
  ShieldCheck,
  FileText,
  Settings,
  ClipboardList,
  User,
};

const roleBadgeColors: Record<UserRole, string> = {
  super_admin: 'bg-purple-100 text-purple-700',
  admin: 'bg-blue-100 text-blue-700',
  customer: 'bg-green-100 text-green-700',
};

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role as UserRole | undefined;
  const permissions = session?.user?.permissions ?? [];

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (item.roles && !item.roles.includes(role!)) return false;
    if (item.permission && !permissions.includes(item.permission)) return false;
    return true;
  });

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-sidebar-bg text-sidebar-text">
      {/* Brand */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary-500">
          <ShieldCheck className="w-5 h-5 text-white" />
        </div>
        <span className="text-white font-semibold text-lg leading-tight">
          Dashboard
        </span>
      </div>

      {/* User info */}
      <div className="px-4 py-4 border-b border-white/10">
        <div className="flex items-center gap-3 px-3 py-3 rounded-lg bg-white/5">
          <div className="flex items-center justify-center w-9 h-9 rounded-full bg-primary-500 text-white text-sm font-semibold flex-shrink-0">
            {session?.user?.name?.slice(0, 2).toUpperCase() ?? 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-medium truncate">
              {session?.user?.name}
            </p>
            <span
              className={cn(
                'badge text-xs mt-0.5',
                role ? roleBadgeColors[role] : ''
              )}
            >
              {role ? getRoleLabel(role) : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {visibleItems.map((item) => {
          const Icon = iconMap[item.icon];
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-primary-500 text-white'
                  : 'text-sidebar-text hover:bg-sidebar-hover hover:text-white'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              {Icon && <Icon className="w-5 h-5 flex-shrink-0" />}
              <span className="flex-1">{item.label}</span>
              {isActive && <ChevronRight className="w-4 h-4 opacity-70" />}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

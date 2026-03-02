// ============================================================
// Global TypeScript types for the Login Dashboard
// ============================================================

export type UserRole = 'super_admin' | 'admin' | 'customer';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserWithProfile extends User {
  profile?: CustomerProfile | null;
}

export interface CustomerProfile {
  id: number;
  user_id: number;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Permission {
  id: number;
  name: string;
  label: string;
  description: string | null;
  module: string;
  created_at: string;
}

export interface AdminPermission {
  id: number;
  admin_id: number;
  permission_id: number;
  granted_by: number;
  created_at: string;
  permission?: Permission;
}

export interface AuditLog {
  id: number;
  user_id: number | null;
  action: string;
  module: string | null;
  entity_id: number | null;
  details: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  user_name?: string;
}

// API response wrappers
export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  error: string;
  code?: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// Dashboard stats
export interface DashboardStats {
  totalUsers: number;
  totalAdmins: number;
  totalCustomers: number;
  activeUsers: number;
  recentLogins: number;
}

// Sidebar navigation item
export interface NavItem {
  label: string;
  href: string;
  icon: string;
  permission?: string; // required permission name, or undefined = always visible
  roles?: UserRole[];  // allowed roles; undefined = all roles
}

// Extend next-auth session types
declare module 'next-auth' {
  interface Session {
    user: {
      id: number;
      name: string;
      email: string;
      role: UserRole;
      permissions: string[];
    };
  }

  interface User {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    permissions: string[];
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: number;
    role: UserRole;
    permissions: string[];
  }
}

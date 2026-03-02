/**
 * NextAuth configuration — credentials provider with role-based sessions.
 */
import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { queryOne, query } from '@/lib/db';
import type { User, Permission } from '@/types';

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: 'jwt', maxAge: 8 * 60 * 60 }, // 8 hours

  pages: {
    signIn: '/login',
    error: '/login',
  },

  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) {
          throw new Error('Email and password are required.');
        }

        const user = await queryOne<User & { password: string }>(
          'SELECT id, name, email, password, role, is_active FROM users WHERE email = ? LIMIT 1',
          [credentials.email.toLowerCase().trim()]
        );

        if (!user) {
          throw new Error('Invalid email or password.');
        }

        if (!user.is_active) {
          throw new Error('Your account has been deactivated. Contact support.');
        }

        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) {
          throw new Error('Invalid email or password.');
        }

        // Load permissions for admin users
        const permissions = await loadUserPermissions(user.id, user.role);

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          permissions,
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as number;
        token.role = user.role;
        token.permissions = user.permissions;
      }
      return token;
    },

    async session({ session, token }) {
      session.user = {
        id: token.id,
        name: token.name ?? '',
        email: token.email ?? '',
        role: token.role,
        permissions: token.permissions,
      };
      return session;
    },
  },
};

/**
 * Resolve which permission strings a user holds.
 * Super admins get all permissions implicitly.
 * Regular admins get only their explicitly assigned permissions.
 * Customers have no dashboard permissions.
 */
async function loadUserPermissions(
  userId: number,
  role: string
): Promise<string[]> {
  if (role === 'super_admin') {
    const all = await query<Permission>(
      'SELECT name FROM permissions ORDER BY name'
    );
    return all.map((p) => p.name);
  }

  if (role === 'admin') {
    const assigned = await query<{ name: string }>(
      `SELECT p.name
         FROM admin_permissions ap
         JOIN permissions p ON p.id = ap.permission_id
        WHERE ap.admin_id = ?
        ORDER BY p.name`,
      [userId]
    );
    return assigned.map((p) => p.name);
  }

  return [];
}

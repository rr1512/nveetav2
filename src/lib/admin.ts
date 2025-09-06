import { getCurrentUser } from './auth'
import { supabaseAdmin } from './supabase-admin'

export interface AdminUser {
  id: string
  email: string
  name: string
  role: 'user' | 'admin' | 'super_admin'
}

export async function getCurrentAdminUser(): Promise<AdminUser | null> {
  try {
    const user = await getCurrentUser()
    if (!user) return null

    // Get user with role from database
    const { data, error } = await supabaseAdmin
      .from('users')
      .select('id, email, name, role')
      .eq('id', user.id)
      .single()

    if (error || !data) return null

    // Check if user has admin role
    if (data.role !== 'admin' && data.role !== 'super_admin') {
      return null
    }

    return data as AdminUser
  } catch (error) {
    console.error('Error getting admin user:', error)
    return null
  }
}

export function isAdmin(user: AdminUser | null): boolean {
  return user?.role === 'admin' || user?.role === 'super_admin'
}

export function isSuperAdmin(user: AdminUser | null): boolean {
  return user?.role === 'super_admin'
}

export async function requireAdmin(): Promise<AdminUser> {
  const adminUser = await getCurrentAdminUser()
  if (!adminUser) {
    throw new Error('Admin access required')
  }
  return adminUser
}

export async function requireSuperAdmin(): Promise<AdminUser> {
  const adminUser = await getCurrentAdminUser()
  if (!adminUser || adminUser.role !== 'super_admin') {
    throw new Error('Super admin access required')
  }
  return adminUser
}
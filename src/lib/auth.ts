import bcrypt from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { supabase } from './supabase'
import { supabaseAdmin } from './supabase-admin'
import type { User } from './supabase'

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback-secret-key')

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

export async function generateToken(userId: string): Promise<string> {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET)
  
  return token
}

export async function verifyToken(token: string): Promise<{ userId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    return { userId: payload.userId as string }
  } catch (error) {
    return null
  }
}

export async function createUser(email: string, password: string, name: string): Promise<User | null> {
  try {
    const hashedPassword = await hashPassword(password)
    
    // Use admin client with service role key
    const { data, error } = await supabaseAdmin
      .from('users')
      .insert([
        {
          email,
          password: hashedPassword,
          name,
        }
      ])
      .select('id, email, name, created_at')
      .single()

    if (error) throw error
    return data as User
  } catch (error) {
    console.error('Error creating user:', error)
    return null
  }
}

export async function authenticateUser(email: string, password: string): Promise<User | null> {
  try {
    // Use admin client with service role key
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('email', email)
      .single()

    if (error || !user) return null

    const isValid = await verifyPassword(password, user.password)
    if (!isValid) return null

    // Return user without password
    const { password: _, ...userWithoutPassword } = user
    return userWithoutPassword as User
  } catch (error) {
    console.error('Error authenticating user:', error)
    return null
  }
}

export async function getUserById(id: string): Promise<User | null> {
  try {
    // Use admin client with service role key
    const { data, error } = await supabaseAdmin
      .from('users')
      .select('id, email, name, created_at')
      .eq('id', id)
      .single()

    if (error) {
      // Handle specific case where no user is found
      if (error.code === 'PGRST116') {
        return null
      }
      throw error
    }
    return data as User
  } catch (error) {
    console.error('Error fetching user:', error)
    return null
  }
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('auth-token')?.value

    if (!token) return null

    const payload = await verifyToken(token)
    if (!payload) return null

    return getUserById(payload.userId)
  } catch (error) {
    console.error('Error getting current user:', error)
    return null
  }
}
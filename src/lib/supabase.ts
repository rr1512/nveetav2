import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface User {
  id: string
  email: string
  name: string
  created_at: string
}

export interface UserWithPassword extends User {
  password: string
}

export interface FileRecord {
  id: string
  user_id: string
  filename: string
  original_name: string
  file_type: 'image' | 'video' | 'document'
  file_size: number
  r2_url: string
  created_at: string
}

export interface Invitation {
  id: string
  user_id: string
  title: string
  slug: string
  template_name: string
  detail_mempelai: Record<string, unknown> // JSONB field for bride/groom details
  detail_acara?: Record<string, unknown> // JSONB field for event details
  gallery?: Record<string, unknown> // JSONB field for photo/video gallery
  music_url?: string // URL to background music file
  love_story?: unknown[] // JSONB array for love story entries
  gift_box?: Record<string, unknown> // JSONB field for gift box (bank accounts & addresses)
  backsound?: string // URL string for backsound audio
  live_streaming?: Record<string, unknown> // JSONB field for live streaming platforms
  settings?: Record<string, unknown> // JSONB field for invitation settings (SEO, social media)
  customization?: Record<string, unknown> // JSONB field for template customization
  cover_image_id?: string
  is_published: boolean
  views_count: number
  created_at: string
  updated_at: string
}

export interface InvitationWithFile extends Invitation {
  cover_image?: FileRecord
}
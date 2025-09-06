import { supabaseAdmin } from './supabase-admin'
import type { Invitation, InvitationWithFile, FileRecord } from './supabase'
import { generateSlug } from './templates'

// Create new invitation
export async function createInvitation(
  userId: string,
  title: string,
  slug: string,
  templateName: string,
  detailUndangan: Record<string, unknown>,
  options?: {
    musicUrl?: string
    loveStory?: unknown[]
    coverImageId?: string
  }
): Promise<Invitation | null> {
  try {
    // Check if slug already exists
    const { data: existingInvitation } = await supabaseAdmin
      .from('invitations')
      .select('id')
      .eq('slug', slug)
      .single()

    if (existingInvitation) {
      throw new Error('Slug sudah digunakan. Silakan pilih slug yang berbeda.')
    }

    const { data, error } = await supabaseAdmin
      .from('invitations')
      .insert([{
        user_id: userId,
        title,
        slug,
        template_name: templateName,
        detail_mempelai: detailUndangan,
        detail_acara: {},
        gallery: {},
        music_url: options?.musicUrl,
        love_story: options?.loveStory || [],
        cover_image_id: options?.coverImageId,
        is_published: false
      }])
      .select()
      .single()

    if (error) throw error
    return data as Invitation
  } catch (error) {
    console.error('Error creating invitation:', error)
    return null
  }
}

// Get user's invitations
export async function getUserInvitations(userId: string): Promise<InvitationWithFile[]> {
  try {
    const { data, error } = await supabaseAdmin
      .from('invitations')
      .select(`
        *,
        cover_image:files(*)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as InvitationWithFile[]
  } catch (error) {
    console.error('Error fetching user invitations:', error)
    return []
  }
}

// Get invitation by ID
export async function getInvitationById(id: string, userId?: string): Promise<InvitationWithFile | null> {
  try {
    let query = supabaseAdmin
      .from('invitations')
      .select(`
        *,
        cover_image:files(*)
      `)
      .eq('id', id)

    if (userId) {
      query = query.eq('user_id', userId)
    }

    const { data, error } = await query.single()

    if (error) throw error

    return data as InvitationWithFile
  } catch (error) {
    console.error('Error fetching invitation:', error)
    return null
  }
}

// Get invitation by slug (for public view)
export async function getInvitationBySlug(slug: string): Promise<InvitationWithFile | null> {
  try {
    const { data, error } = await supabaseAdmin
      .from('invitations')
      .select(`
        *,
        cover_image:files(*)
      `)
      .eq('slug', slug)
      .eq('is_published', true)
      .single()
    
    if (error) throw error

<<<<<<< HEAD
    // Ensure data exists before accessing properties
    if (!data) {
      throw new Error('Invitation not found')
    }

    // Increment view count (handle null/undefined views_count)
    const currentViews = data.views_count || 0
    await supabaseAdmin
      .from('invitations')
      .update({ views_count: currentViews + 1 })
=======
    // Increment view count
    await supabaseAdmin
      .from('invitations')
      .update({ views_count: data.views_count + 1 })
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
      .eq('id', data.id)

    return data as InvitationWithFile
  } catch (error) {
<<<<<<< HEAD
    console.error('Error fetching invitation by slug:', {
      slug,
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    })
=======
    console.error('Error fetching invitation by slug:', error)
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
    return null
  }
}

// Update invitation
export async function updateInvitation(
  id: string,
  userId: string,
  updates: Partial<{
    title: string
    slug: string
    template_name: string
    detail_mempelai: Record<string, unknown>
    detail_acara: Record<string, unknown>
    gallery: Record<string, unknown>
    music_url: string
    love_story: unknown
    cover_image_id: string
    is_published: boolean
    settings: Record<string, unknown>
  }>
): Promise<Invitation | null> {
  try {
    // If slug is being updated, validate uniqueness
    if (updates.slug) {
      const slugRegex = /^[a-z0-9-]+$/;
      if (!slugRegex.test(updates.slug)) {
        throw new Error('Slug hanya boleh berisi huruf kecil, angka, dan tanda strip (-)')
      }

      // Check if new slug already exists (excluding current invitation)
      const { data: existingInvitation } = await supabaseAdmin
        .from('invitations')
        .select('id')
        .eq('slug', updates.slug)
        .neq('id', id)
        .single()

      if (existingInvitation) {
        throw new Error('Slug sudah digunakan. Silakan pilih slug yang berbeda.')
      }
    }
    
    const { data, error } = await supabaseAdmin
      .from('invitations')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()

    if (error) throw error

    return data as Invitation
  } catch (error) {
    console.error('Error updating invitation:', error)
    return null
  }
}

// Delete invitation
export async function deleteInvitation(id: string, userId: string): Promise<boolean> {
  try {
    const { error } = await supabaseAdmin
      .from('invitations')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
    
    if (error) throw error
    return true
  } catch (error) {
    console.error('Error deleting invitation:', error)
    return false
  }
}

// Get invitation stats for user
export async function getUserInvitationStats(userId: string): Promise<{
  total: number
  published: number
  totalViews: number
}> {
  try {
    const { data, error } = await supabaseAdmin
      .from('invitations')
      .select('is_published, views_count')
      .eq('user_id', userId)
    
    if (error) throw error
    
    const total = data.length
    const published = data.filter(inv => inv.is_published).length
    const totalViews = data.reduce((sum, inv) => sum + inv.views_count, 0)
    
    return { total, published, totalViews }
  } catch (error) {
    console.error('Error fetching invitation stats:', error)
    return { total: 0, published: 0, totalViews: 0 }
  }
}
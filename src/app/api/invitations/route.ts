import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { createInvitation, getUserInvitations } from '@/lib/invitations'
import { getAvailableTemplates } from '@/lib/templates'

// GET /api/invitations - Get user's invitations
export async function GET() {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const invitations = await getUserInvitations(user.id)
    
    return NextResponse.json({ invitations })
  } catch (error) {
    console.error('Error fetching invitations:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/invitations - Create new invitation
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const { title, slug, template_name, detail_mempelai, music_url, love_story, cover_image_id } = await request.json()

    if (!title || !slug || !template_name || !detail_mempelai) {
      return NextResponse.json({
        error: 'Missing required fields: title, slug, template_name, detail_mempelai'
      }, { status: 400 })
    }

    // Validate slug format
    const slugRegex = /^[a-z0-9-]+$/;
    if (!slugRegex.test(slug)) {
      return NextResponse.json({
        error: 'Slug hanya boleh berisi huruf kecil, angka, dan tanda strip (-)'
      }, { status: 400 })
    }
    
    // Validate template exists
    const templates = getAvailableTemplates()
    const templateExists = templates.some(t => t.id === template_name)
    
    if (!templateExists) {
      return NextResponse.json({ error: 'Invalid template' }, { status: 400 })
    }
    
    const invitation = await createInvitation(
      user.id,
      title,
      slug,
      template_name,
      detail_mempelai,
      {
        musicUrl: music_url,
        loveStory: love_story || [],
        coverImageId: cover_image_id
      }
    )
    
    if (!invitation) {
      return NextResponse.json({ error: 'Failed to create invitation' }, { status: 500 })
    }
    
    return NextResponse.json({ invitation }, { status: 201 })
  } catch (error) {
    console.error('Error creating invitation:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
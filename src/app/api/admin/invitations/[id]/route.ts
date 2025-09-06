import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { supabaseAdmin } from '@/lib/supabase-admin'

// GET /api/admin/invitations/[id] - Get specific invitation
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin()

    const { id } = await params

    const { data: invitation, error } = await supabaseAdmin
      .from('invitations')
      .select(`
        *,
        users!inner(
          id,
          name,
          email
        )
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching invitation:', error)
      return NextResponse.json({ error: 'Invitation not found' }, { status: 404 })
    }

    // Get invitation statistics
    const { data: guests } = await supabaseAdmin
      .from('guests')
      .select('id, is_attending, created_at')
      .eq('invitation_id', id)

    const { data: files } = await supabaseAdmin
      .from('files')
      .select('id, filename, file_type, file_size, created_at')
      .eq('invitation_id', id)

    const { data: wishes } = await supabaseAdmin
      .from('wishes')
      .select('id, created_at')
      .eq('invitation_id', id)

    return NextResponse.json({
      invitation,
      stats: {
        totalGuests: guests?.length || 0,
        attendingGuests: guests?.filter(g => g.is_attending).length || 0,
        totalFiles: files?.length || 0,
        totalFileSize: files?.reduce((sum, file) => sum + (file.file_size || 0), 0) || 0,
        totalWishes: wishes?.length || 0
      }
    })
  } catch (error) {
    console.error('Error in GET /api/admin/invitations/[id]:', error)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}

// PUT /api/admin/invitations/[id] - Update invitation
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin()

    const { id } = await params
    const updates = await request.json()

    // Remove fields that shouldn't be updated directly
    delete updates.id
    delete updates.created_at
    delete updates.user_id

    const { data: invitation, error } = await supabaseAdmin
      .from('invitations')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        users!inner(
          id,
          name,
          email
        )
      `)
      .single()

    if (error) {
      console.error('Error updating invitation:', error)
      return NextResponse.json({ error: 'Failed to update invitation' }, { status: 500 })
    }

    return NextResponse.json({ invitation })
  } catch (error) {
    console.error('Error in PUT /api/admin/invitations/[id]:', error)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}

// DELETE /api/admin/invitations/[id] - Delete invitation
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin()
    const { id } = await params

    // Check if invitation exists
    const { data: invitation } = await supabaseAdmin
      .from('invitations')
      .select('id, title')
      .eq('id', id)
      .single()

    if (!invitation) {
      return NextResponse.json({ error: 'Invitation not found' }, { status: 404 })
    }

    // Delete invitation (cascade will handle related data)
    const { error } = await supabaseAdmin
      .from('invitations')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting invitation:', error)
      return NextResponse.json({ error: 'Failed to delete invitation' }, { status: 500 })
    }

    return NextResponse.json({ message: 'Invitation deleted successfully' })
  } catch (error) {
    console.error('Error in DELETE /api/admin/invitations/[id]:', error)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}
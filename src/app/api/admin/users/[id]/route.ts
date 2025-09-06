import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { supabaseAdmin } from '@/lib/supabase-admin'

// GET /api/admin/users/[id] - Get specific user
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin()

    const { id } = await params

    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('id, email, name, role, is_suspended, created_at')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching user:', error)
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get user statistics
    const { data: invitations } = await supabaseAdmin
      .from('invitations')
      .select('id, title, is_published, created_at')
      .eq('user_id', id)

    const { data: files } = await supabaseAdmin
      .from('files')
      .select('id, filename, file_type, file_size, created_at')
      .eq('user_id', id)

    return NextResponse.json({
      user,
      stats: {
        totalInvitations: invitations?.length || 0,
        publishedInvitations: invitations?.filter(i => i.is_published).length || 0,
        totalFiles: files?.length || 0,
        totalFileSize: files?.reduce((sum, file) => sum + (file.file_size || 0), 0) || 0
      }
    })
  } catch (error) {
    console.error('Error in GET /api/admin/users/[id]:', error)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}

// PUT /api/admin/users/[id] - Update user
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin()

    const { id } = await params
    const updates = await request.json()

    // Remove sensitive fields
    delete updates.password
    delete updates.id
    delete updates.created_at

    // Validate role if being updated
    if (updates.role && !['user', 'admin', 'super_admin'].includes(updates.role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
    }

    const { data: user, error } = await supabaseAdmin
      .from('users')
      .update(updates)
      .eq('id', id)
      .select('id, email, name, role, is_suspended, created_at')
      .single()

    if (error) {
      console.error('Error updating user:', error)
      return NextResponse.json({ error: 'Failed to update user' }, { status: 500 })
    }

    return NextResponse.json({ user })
  } catch (error) {
    console.error('Error in PUT /api/admin/users/[id]:', error)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}

// DELETE /api/admin/users/[id] - Delete user
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const adminUser = await requireAdmin()
    const { id } = await params

    // Prevent admin from deleting themselves
    if (adminUser.id === id) {
      return NextResponse.json({ error: 'Cannot delete your own account' }, { status: 400 })
    }

    // Check if user exists
    const { data: user } = await supabaseAdmin
      .from('users')
      .select('id, role')
      .eq('id', id)
      .single()

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Prevent deletion of super_admin (only super_admin can delete super_admin)
    if (user.role === 'super_admin' && adminUser.role !== 'super_admin') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }

    // Delete user (cascade will handle related data)
    const { error } = await supabaseAdmin
      .from('users')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting user:', error)
      return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 })
    }

    return NextResponse.json({ message: 'User deleted successfully' })
  } catch (error) {
    console.error('Error in DELETE /api/admin/users/[id]:', error)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}
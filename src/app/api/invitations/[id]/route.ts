import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getInvitationById, updateInvitation, deleteInvitation } from '@/lib/invitations'
import { getAvailableTemplates } from '@/lib/templates'

// GET /api/invitations/[id] - Get specific invitation
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const invitation = await getInvitationById(id, user.id)
    
    if (!invitation) {
      return NextResponse.json({ error: 'Invitation not found' }, { status: 404 })
    }
    
    return NextResponse.json({ invitation })
  } catch (error) {
    console.error('Error fetching invitation:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/invitations/[id] - Update invitation
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const updates = await request.json()

    // Validate template if being updated
    if (updates.template_name) {
      const templates = getAvailableTemplates()
      const templateExists = templates.some(t => t.id === updates.template_name)

      if (!templateExists) {
        return NextResponse.json({ error: 'Invalid template' }, { status: 400 })
      }
    }

    const invitation = await updateInvitation(id, user.id, updates)
    
    if (!invitation) {
      return NextResponse.json({ error: 'Failed to update invitation' }, { status: 500 })
    }
    
    return NextResponse.json({ invitation })
  } catch (error) {
    console.error('Error updating invitation:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/invitations/[id] - Delete invitation
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const success = await deleteInvitation(id, user.id)
    
    if (!success) {
      return NextResponse.json({ error: 'Failed to delete invitation' }, { status: 500 })
    }
    
    return NextResponse.json({ message: 'Invitation deleted successfully' })
  } catch (error) {
    console.error('Error deleting invitation:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getInvitationById, updateInvitation } from '@/lib/invitations'

interface SettingsData {
  og_image?: string
  title?: string
  description?: string
}

// GET /api/invitations/[id]/settings - Get invitation settings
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

    return NextResponse.json({
      settings: invitation.settings || {}
    })
  } catch (error) {
    console.error('Error fetching invitation settings:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/invitations/[id]/settings - Update invitation settings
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
    const updates: SettingsData = await request.json()

    // Validate input
    if (updates.title && updates.title.length > 100) {
      return NextResponse.json({ error: 'Title too long (max 100 characters)' }, { status: 400 })
    }

    if (updates.description && updates.description.length > 300) {
      return NextResponse.json({ error: 'Description too long (max 300 characters)' }, { status: 400 })
    }

    // Get current invitation to merge settings
    const currentInvitation = await getInvitationById(id, user.id)

    if (!currentInvitation) {
      return NextResponse.json({ error: 'Invitation not found' }, { status: 404 })
    }

    // Merge current settings with updates
    const currentSettings = currentInvitation.settings || {}
    const newSettings = {
      ...currentSettings,
      ...updates,
      // Remove empty strings, keep only valid values
      og_image: updates.og_image || currentSettings.og_image,
      title: updates.title?.trim() || currentSettings.title,
      description: updates.description?.trim() || currentSettings.description
    }

    // Update invitation with new settings
    const updatedInvitation = await updateInvitation(id, user.id, {
      settings: newSettings
    })

    if (!updatedInvitation) {
      return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
    }

    return NextResponse.json({
      settings: updatedInvitation.settings || {}
    })
  } catch (error) {
    console.error('Error updating invitation settings:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/invitations/[id]/settings - Reset settings to default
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

    // Reset settings to empty object
    const updatedInvitation = await updateInvitation(id, user.id, {
      settings: {}
    })

    if (!updatedInvitation) {
      return NextResponse.json({ error: 'Failed to reset settings' }, { status: 500 })
    }

    return NextResponse.json({
      message: 'Settings reset successfully',
      settings: {}
    })
  } catch (error) {
    console.error('Error resetting invitation settings:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

interface GuestUpdateData {
  guest_name?: string
  guest_address?: string
  guest_phone?: string
  guest_category?: string
  guest_slug?: string
  notes?: string
}

// PUT - Update a guest
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const guestId = parseInt(id)
    if (isNaN(guestId)) {
      return NextResponse.json(
        { error: 'Invalid guest ID' },
        { status: 400 }
      )
    }

    const body: GuestUpdateData = await request.json()

    // Check if guest exists
    const { data: existingGuest } = await supabaseAdmin
      .from('guests')
      .select('id, invitation_id, guest_name')
      .eq('id', guestId)
      .single()

    if (!existingGuest) {
      return NextResponse.json(
        { error: 'Guest not found' },
        { status: 404 }
      )
    }

    // Prepare update data
    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString()
    }

    // Handle guest_name and guest_slug
    if (body.guest_name !== undefined) {
      updateData.guest_name = body.guest_name.trim()

      // Generate new slug if name changed
      if (body.guest_name.trim() !== existingGuest.guest_name) {
        const newSlug = body.guest_slug || body.guest_name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
        updateData.guest_slug = newSlug

        // Check for duplicate slug
        const { data: duplicateSlug } = await supabaseAdmin
          .from('guests')
          .select('id')
          .eq('invitation_id', existingGuest.invitation_id)
          .eq('guest_slug', newSlug)
          .neq('id', guestId)
          .single()

        if (duplicateSlug) {
          return NextResponse.json(
            { error: 'Guest dengan slug ini sudah ada. Silakan gunakan nama yang berbeda.' },
            { status: 409 }
          )
        }
      }
    }

    // Handle guest_slug separately (if provided)
    if (body.guest_slug !== undefined && !updateData.guest_slug) {
      const { data: duplicateSlug } = await supabaseAdmin
        .from('guests')
        .select('id')
        .eq('invitation_id', existingGuest.invitation_id)
        .eq('guest_slug', body.guest_slug)
        .neq('id', guestId)
        .single()

      if (duplicateSlug) {
        return NextResponse.json(
          { error: 'Guest dengan slug ini sudah ada.' },
          { status: 409 }
        )
      }
      updateData.guest_slug = body.guest_slug
    }

    if (body.guest_address !== undefined) {
      updateData.guest_address = body.guest_address?.trim() || null
    }

    if (body.guest_phone !== undefined) {
      updateData.guest_phone = body.guest_phone?.trim() || null
    }

    if (body.guest_category !== undefined) {
      updateData.guest_category = body.guest_category
    }

    if (body.notes !== undefined) {
      updateData.notes = body.notes?.trim() || null
    }

    // Update guest
    const { data: updatedGuest, error: updateError } = await supabaseAdmin
      .from('guests')
      .update(updateData)
      .eq('id', guestId)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating guest:', updateError)
      return NextResponse.json(
        { error: 'Failed to update guest' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      guest: updatedGuest,
      message: 'Guest updated successfully'
    })
  } catch (error) {
    console.error('Unexpected error updating guest:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE - Delete a guest
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const guestId = parseInt(id)
    if (isNaN(guestId)) {
      return NextResponse.json(
        { error: 'Invalid guest ID' },
        { status: 400 }
      )
    }

    // Check if guest exists
    const { data: existingGuest } = await supabaseAdmin
      .from('guests')
      .select('id, guest_name')
      .eq('id', guestId)
      .single()

    if (!existingGuest) {
      return NextResponse.json(
        { error: 'Guest not found' },
        { status: 404 }
      )
    }

    // Delete guest (this will cascade delete related wishes due to foreign key constraint)
    const { error: deleteError } = await supabaseAdmin
      .from('guests')
      .delete()
      .eq('id', guestId)

    if (deleteError) {
      console.error('Error deleting guest:', deleteError)
      return NextResponse.json(
        { error: 'Failed to delete guest' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: 'Guest deleted successfully'
    })
  } catch (error) {
    console.error('Unexpected error deleting guest:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

interface RSVPGUESTData {
  guest_name: string
  form_guest_name?: string // Name from form input (for wishes)
  attendance_status: 'confirmed' | 'declined' | 'pending'
  number_of_guests: number | string // Allow string from form data
  message?: string // Will be moved to wishes table if provided
}

// GET - Fetch all RSVP guests for an invitation
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ invitationId: string }> }
) {
  try {
    const { invitationId } = await params

    const { data: rsvpGuests, error } = await supabaseAdmin
      .from('guests')
      .select('*')
      .eq('invitation_id', invitationId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching RSVP guests:', error)
      return NextResponse.json(
        { error: 'Failed to fetch RSVP data' },
        { status: 500 }
      )
    }



    return NextResponse.json({
      rsvp_guests: rsvpGuests || []
    })

  } catch (error) {
    console.error('Unexpected error in RSVP API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST - Create a new RSVP guest
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ invitationId: string }> }
) {
  try {
    const { invitationId } = await params
    const body: RSVPGUESTData = await request.json()



    // Validate required fields
    if (!body.guest_name?.trim()) {
      return NextResponse.json(
        { error: 'Nama tamu diperlukan' },
        { status: 400 }
      )
    }

    if (!['confirmed', 'declined', 'pending'].includes(body.attendance_status)) {
      return NextResponse.json(
        { error: 'Status kehadiran tidak valid' },
        { status: 400 }
      )
    }

    // Convert number_of_guests to number if it's a string
    const numberOfGuests = typeof body.number_of_guests === 'string'
      ? parseInt(body.number_of_guests)
      : body.number_of_guests;

    if (isNaN(numberOfGuests) || numberOfGuests < 0 || numberOfGuests > 10) {
      return NextResponse.json(
        { error: 'Jumlah tamu harus antara 0-10' },
        { status: 400 }
      )
    }

    // Check if invitation exists
    const { data: invitation, error: invitationError } = await supabaseAdmin
      .from('invitations')
      .select('id')
      .eq('id', invitationId)
      .single()

    if (invitationError || !invitation) {
      return NextResponse.json(
        { error: 'Undangan tidak ditemukan' },
        { status: 404 }
      )
    }

    // Check if guest already RSVP'd (by name only since email/phone are optional)
    const { data: existingGuest } = await supabaseAdmin
      .from('guests')
      .select('id')
      .eq('invitation_id', invitationId)
      .eq('guest_name', body.guest_name.trim())
      .single()

    if (existingGuest) {
      // Update existing RSVP
      const { data: updatedGuest, error: updateError } = await supabaseAdmin
        .from('guests')
        .update({
          attendance_status: body.attendance_status,
          number_of_guests: numberOfGuests,
          rsvp_responded_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', existingGuest.id)
        .select()
        .single()

      if (updateError) {
        console.error('Error updating RSVP:', updateError)
        return NextResponse.json(
          { error: 'Gagal mengupdate RSVP' },
          { status: 500 }
        )
      }

      // Handle message update - create or update wish
      if (body.message?.trim()) {
        const wishGuestName = body.form_guest_name?.trim() || body.guest_name.trim();

        const { data: existingWish } = await supabaseAdmin
          .from('wishes')
          .select('id')
          .eq('guest_id', existingGuest.id)
          .single()

        if (existingWish) {
          // Update existing wish
          await supabaseAdmin
            .from('wishes')
            .update({
              message: body.message.trim(),
              guest_name: wishGuestName,
              updated_at: new Date().toISOString()
            })
            .eq('id', existingWish.id)
        } else {
          // Create new wish linked to RSVP
          await supabaseAdmin
            .from('wishes')
            .insert({
              invitation_id: invitationId,
              guest_id: existingGuest.id,
              guest_name: wishGuestName,
              message: body.message.trim()
            })
        }
      }

      return NextResponse.json({
        rsvp_guest: updatedGuest,
        message: 'RSVP berhasil diupdate!'
      })
    } else {
      // Create new RSVP guest entry
      const guestSlug = body.guest_name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
      const { data: newGuest, error: insertError } = await supabaseAdmin
        .from('guests')
        .insert({
          invitation_id: invitationId,
          guest_name: body.guest_name.trim(),
          guest_slug: guestSlug,
          attendance_status: body.attendance_status,
          number_of_guests: numberOfGuests,
          guest_category: 'general',
          rsvp_responded_at: new Date().toISOString()
        })
        .select()
        .single()

      if (insertError) {
        console.error('Error creating RSVP:', insertError)
        return NextResponse.json(
          { error: 'Gagal mengirim RSVP' },
          { status: 500 }
        )
      }

      // Create wish if message is provided
      if (body.message?.trim()) {
        const wishGuestName = body.form_guest_name?.trim() || body.guest_name.trim();

        const { error: wishError } = await supabaseAdmin
          .from('wishes')
          .insert({
            invitation_id: invitationId,
            guest_id: newGuest.id,
            guest_name: wishGuestName,
            message: body.message.trim()
          })

        if (wishError) {
          console.error('Error creating wish:', wishError)
          // Don't fail the whole request if wish creation fails
        }
      }

      return NextResponse.json({
        rsvp_guest: newGuest,
        message: 'RSVP berhasil dikirim!'
      })
    }

  } catch (error) {
    console.error('Unexpected error creating RSVP:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
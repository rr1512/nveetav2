import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

interface WishData {
  guest_name: string
  message: string
}

// GET - Fetch all wishes for an invitation
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ invitationId: string }> }
) {
  try {
    const { invitationId } = await params

    const { data: wishes, error } = await supabaseAdmin
      .from('wishes')
      .select(`
<<<<<<< HEAD
        id,
        invitation_id,
        guest_name,
        message,
        is_approved,
        created_at,
        updated_at,
=======
        *,
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
        guests(
          id,
          guest_name,
          guest_address,
          guest_slug,
          number_of_guests,
          created_at,
          updated_at
        )
      `)
      .eq('invitation_id', invitationId)
      .eq('is_approved', true)
<<<<<<< HEAD
      .order('updated_at', { ascending: false, nullsFirst: false })
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching wishes:', error)
      return NextResponse.json(
        { error: 'Failed to fetch wishes' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      wishes: wishes || []
    })

  } catch (error) {
    console.error('Unexpected error in wishes API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST - Create a new wish
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ invitationId: string }> }
) {
  try {
    const { invitationId } = await params
    const body: WishData = await request.json()

    // Validate required fields
    if (!body.guest_name?.trim() || !body.message?.trim()) {
      return NextResponse.json(
        { error: 'Nama tamu dan pesan diperlukan' },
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

    // Create new wish
    const { data: newWish, error: insertError } = await supabaseAdmin
      .from('wishes')
      .insert({
        invitation_id: invitationId,
        guest_name: body.guest_name.trim(),
        message: body.message.trim(),
        is_approved: true // Auto approve for now
      })
      .select()
      .single()

    if (insertError) {
      console.error('Error creating wish:', insertError)
      return NextResponse.json(
        { error: 'Gagal mengirim ucapan' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      wish: newWish,
      message: 'Ucapan berhasil dikirim!'
    })

  } catch (error) {
    console.error('Unexpected error creating wish:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
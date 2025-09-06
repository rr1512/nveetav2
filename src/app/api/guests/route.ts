import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

interface GuestData {
  invitation_id: string
  guest_name: string
  guest_address?: string
  guest_phone?: string
  guest_category?: string
  guest_slug?: string
  notes?: string
}

// GET - Fetch all guests for an invitation
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const invitationId = searchParams.get('invitationId')

    if (!invitationId) {
      return NextResponse.json(
        { error: 'Invitation ID is required' },
        { status: 400 }
      )
    }

    const { data: guests, error } = await supabaseAdmin
      .from('guests')
      .select('*')
      .eq('invitation_id', invitationId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching guests:', error)
      return NextResponse.json(
        { error: 'Failed to fetch guests' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      guests: guests || [],
      message: 'Guests fetched successfully'
    })
  } catch (error) {
    console.error('Unexpected error fetching guests:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST - Create a new guest
export async function POST(request: NextRequest) {
  try {
    const body: GuestData = await request.json()

    // Validate required fields
    if (!body.invitation_id || !body.guest_name) {
      return NextResponse.json(
        { error: 'Invitation ID and guest name are required' },
        { status: 400 }
      )
    }

    // Check if invitation exists
    const { data: invitation } = await supabaseAdmin
      .from('invitations')
      .select('id')
      .eq('id', body.invitation_id)
      .single()

    if (!invitation) {
      return NextResponse.json(
        { error: 'Invitation not found' },
        { status: 404 }
      )
    }

    // Generate guest slug from name
    const guestSlug = body.guest_slug || body.guest_name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')

    // Check for duplicate guest slug in same invitation
    const { data: existingSlug } = await supabaseAdmin
      .from('guests')
      .select('id')
      .eq('invitation_id', body.invitation_id)
      .eq('guest_slug', guestSlug)
      .single()

    if (existingSlug) {
      return NextResponse.json(
        { error: 'Guest dengan nama ini sudah ada. Silakan gunakan nama yang berbeda.' },
        { status: 409 }
      )
    }

    // Prepare guest data - simplified
    const guestData = {
      invitation_id: body.invitation_id,
      guest_name: body.guest_name.trim(),
      guest_address: body.guest_address?.trim() || null,
      guest_phone: body.guest_phone?.trim() || null,
      guest_category: body.guest_category || 'general',
      guest_slug: guestSlug,
      notes: body.notes?.trim() || null
    }

    // Note: We already checked for duplicate guest_slug above

    // Create guest
    const { data: newGuest, error: insertError } = await supabaseAdmin
      .from('guests')
      .insert(guestData)
      .select()
      .single()

    if (insertError) {
      console.error('Error creating guest:', insertError)
      return NextResponse.json(
        { error: 'Failed to create guest' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      guest: newGuest,
      message: 'Guest created successfully'
    }, { status: 201 })
  } catch (error) {
    console.error('Unexpected error creating guest:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
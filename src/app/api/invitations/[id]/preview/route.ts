<<<<<<< HEAD
/* eslint-disable @typescript-eslint/no-explicit-any */
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getInvitationById } from '@/lib/invitations'
import { getTemplate, renderTemplate } from '@/lib/templates'
import { supabaseAdmin } from '@/lib/supabase-admin'

// GET /api/invitations/[id]/preview - Preview invitation with real data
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

    const template = getTemplate(invitation.template_name)

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 })
    }

    // Prepare data for template rendering
    const brideGroomData = (invitation.detail_mempelai?.['bride-groom'] as Record<string, unknown>) || {}
    const eventData = (invitation.detail_acara?.events as unknown[]) || []

    // Process events to format time display with timezone
    const processedEvents = eventData.map((event: unknown) => {
<<<<<<< HEAD
      const eventObj = event as { start_time?: string; end_time?: string; timezone?: string; until_finished?: boolean; is_main_event?: boolean };
=======
      const eventObj = event as { start_time?: string; end_time?: string; timezone?: string; until_finished?: boolean };
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
      return {
        ...eventObj,
        time_display: eventObj.until_finished
          ? `${eventObj.start_time || ''} ${eventObj.timezone || 'WIB'} s/d selesai`
          : `${eventObj.start_time || ''} - ${eventObj.end_time || ''} ${eventObj.timezone || 'WIB'}`.trim()
      };
    })

<<<<<<< HEAD
    // Find main event for countdown and header display
    const mainEvent = processedEvents.find((event: any) => event.is_main_event) || processedEvents[0] || null

    const renderData: Record<string, unknown> = {}

    // Bride-groom data
    renderData.bride_nickname = (brideGroomData as Record<string, unknown>).bride_nickname || 'Nama Panggilan Wanita'
    renderData.bride_full_name = (brideGroomData as Record<string, unknown>).bride_full_name || 'Nama Lengkap Wanita'
    renderData.bride_parents = (brideGroomData as Record<string, unknown>).bride_parents || 'Nama Orangtua Wanita'
    renderData.bride_instagram = (brideGroomData as Record<string, unknown>).bride_instagram || ''
    renderData.bride_facebook = (brideGroomData as Record<string, unknown>).bride_facebook || ''
    renderData.bride_tiktok = (brideGroomData as Record<string, unknown>).bride_tiktok || ''
    renderData.groom_nickname = (brideGroomData as Record<string, unknown>).groom_nickname || 'Nama Panggilan Pria'
    renderData.groom_full_name = (brideGroomData as Record<string, unknown>).groom_full_name || 'Nama Lengkap Pria'
    renderData.groom_parents = (brideGroomData as Record<string, unknown>).groom_parents || 'Nama Orangtua Pria'
    renderData.groom_instagram = (brideGroomData as Record<string, unknown>).groom_instagram || ''
    renderData.groom_facebook = (brideGroomData as Record<string, unknown>).groom_facebook || ''
    renderData.groom_tiktok = (brideGroomData as Record<string, unknown>).groom_tiktok || ''

    // Event data with processed time
    renderData.events = processedEvents

    // Main event for countdown and header display
    renderData.main_event = mainEvent

    // Gallery data with titles for lightbox
    renderData.gallery = invitation.gallery ? {
      ...invitation.gallery,
      photos: Array.isArray(invitation.gallery.photos) ? invitation.gallery.photos.map((photo: any, index: number) => ({
        url: photo.url || photo,
        title: photo.title || `Gallery Image ${index + 1}`
      })) : [],
      videos: Array.isArray(invitation.gallery.videos) ? invitation.gallery.videos.map((video: any, index: number) => ({
        url: video.url || video,
        title: video.title || `Gallery Video ${index + 1}`
      })) : []
    } : null

    // Love story data
    renderData['love_story'] = invitation.love_story

    // Gift box data
    renderData['gift_box'] = invitation.gift_box

    // Backsound data
    renderData['backsound'] = invitation.backsound

    // Live streaming data
    renderData['live_streaming'] = invitation.live_streaming

    // Get template
    const templateData = getTemplate(invitation.template_name)

    // Customization data
    renderData['customization'] = invitation.customization || {}
=======
    const templateData: Record<string, unknown> = {}

    // Bride-groom data
    templateData.bride_nickname = (brideGroomData as Record<string, unknown>).bride_nickname || 'Nama Panggilan Wanita'
    templateData.bride_full_name = (brideGroomData as Record<string, unknown>).bride_full_name || 'Nama Lengkap Wanita'
    templateData.bride_parents = (brideGroomData as Record<string, unknown>).bride_parents || 'Nama Orangtua Wanita'
    templateData.bride_instagram = (brideGroomData as Record<string, unknown>).bride_instagram || ''
    templateData.bride_facebook = (brideGroomData as Record<string, unknown>).bride_facebook || ''
    templateData.bride_tiktok = (brideGroomData as Record<string, unknown>).bride_tiktok || ''
    templateData.groom_nickname = (brideGroomData as Record<string, unknown>).groom_nickname || 'Nama Panggilan Pria'
    templateData.groom_full_name = (brideGroomData as Record<string, unknown>).groom_full_name || 'Nama Lengkap Pria'
    templateData.groom_parents = (brideGroomData as Record<string, unknown>).groom_parents || 'Nama Orangtua Pria'
    templateData.groom_instagram = (brideGroomData as Record<string, unknown>).groom_instagram || ''
    templateData.groom_facebook = (brideGroomData as Record<string, unknown>).groom_facebook || ''
    templateData.groom_tiktok = (brideGroomData as Record<string, unknown>).groom_tiktok || ''

    // Event data with processed time
    templateData.events = processedEvents

    // Gallery data
    templateData.gallery = invitation.gallery

    // Love story data
    templateData['love_story'] = invitation.love_story

    // Gift box data
    templateData['gift_box'] = invitation.gift_box

    // Backsound data
    templateData['backsound'] = invitation.backsound

    // Live streaming data
    templateData['live_streaming'] = invitation.live_streaming
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257

    // Wishes data - fetch approved wishes for this invitation
    try {
      const { data: wishes, error: wishesError } = await supabaseAdmin
        .from('wishes')
        .select('*')
        .eq('invitation_id', id)
        .eq('is_approved', true)
        .order('created_at', { ascending: false })

      if (!wishesError) {
<<<<<<< HEAD
        renderData['wishes'] = wishes || []
      } else {
        renderData['wishes'] = []
      }
    } catch (error) {
      console.error('Error fetching wishes for preview:', error)
      renderData['wishes'] = []
=======
        templateData['wishes'] = wishes || []
      } else {
        templateData['wishes'] = []
      }
    } catch (error) {
      console.error('Error fetching wishes for preview:', error)
      templateData['wishes'] = []
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
    }

    // RSVP data - fetch all RSVP guests for this invitation
    try {
      const { data: rsvpGuests, error: rsvpError } = await supabaseAdmin
        .from('guests')
        .select('*')
        .eq('invitation_id', id)
        .order('created_at', { ascending: false })

          // RSVP data - only store the guests data without summary
    if (!rsvpError) {
<<<<<<< HEAD
        renderData['rsvp_guests'] = rsvpGuests || []
    } else {
        renderData['rsvp_guests'] = []
    }
    } catch (error) {
      console.error('Error fetching RSVP guests for preview:', error)
      renderData['rsvp_guests'] = []
    }

    // Invitation ID for wishes and RSVP APIs
    renderData['invitation_id'] = id

    const renderedHtml = renderTemplate(templateData!.html, renderData)
=======
        templateData['rsvp_guests'] = rsvpGuests || []
    } else {
        templateData['rsvp_guests'] = []
    }
    } catch (error) {
      console.error('Error fetching RSVP guests for preview:', error)
      templateData['rsvp_guests'] = []
    }

    // Invitation ID for wishes and RSVP APIs
    templateData['invitation_id'] = id

    const renderedHtml = renderTemplate(template.html, templateData)
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257

    return new NextResponse(renderedHtml, {
      headers: {
        'Content-Type': 'text/html',
      },
    })
  } catch (error) {
    console.error('Error previewing invitation:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
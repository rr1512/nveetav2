import { redirect, notFound } from 'next/navigation'
import { getInvitationBySlug } from '@/lib/invitations'
import { getTemplate, renderTemplate, formatDateDisplay, formatEventDate } from '@/lib/templates'
import { supabaseAdmin } from '@/lib/supabase-admin'
import type { Metadata } from 'next'

interface PageProps {
  params: Promise<{
    slug: string
    guestSlug: string
  }>
}

// Helper function to get base URL
function getBaseUrl() {
  // For production, you can set this in environment variables
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL
  }

  // For development
  if (process.env.NODE_ENV === 'development') {
    return 'http://localhost:3000'
  }

  // For production, try to get from headers (if available)
  return 'https://your-domain.com'
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, guestSlug } = await params
  const invitation = await getInvitationBySlug(slug)

  if (!invitation) {
    return {
      title: 'Undangan Tidak Ditemukan',
    }
  }

  // Get settings from invitation
  const settings = invitation.settings as { title?: string; description?: string; og_image?: string } || {}
  const baseUrl = getBaseUrl()

  // Use settings data if available, otherwise fall back to defaults
  const title = settings.title || invitation.title
  const description = settings.description || `Undangan digital: ${invitation.title}`
  const ogImage = settings.og_image || invitation.cover_image?.r2_url

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: ogImage ? [{
        url: ogImage,
        width: 1200,
        height: 630,
        alt: title,
      }] : [],
      url: `${baseUrl}/${invitation.slug}/${guestSlug}`,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ogImage ? [ogImage] : [],
    },
  }
}

export default async function GuestInvitationPage({ params }: PageProps) {
  const { slug, guestSlug } = await params

  // Get invitation data
  const invitation = await getInvitationBySlug(slug)

  if (!invitation) {
    notFound()
  }

  // Check if invitation is published
  if (!invitation.is_published) {
    notFound()
  }

  // Find guest by slug
  const { data: guest } = await supabaseAdmin
    .from('guests')
    .select('id, guest_name, guest_address, guest_phone, guest_category')
    .eq('invitation_id', invitation.id)
    .eq('guest_slug', guestSlug)
    .single()

  if (!guest) {
    // Redirect to main invitation if guest not found
    redirect(`/${slug}`)
  }

  const template = getTemplate(invitation.template_name)

  if (!template) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Template Tidak Ditemukan</h1>
          <p className="text-gray-600">Template untuk undangan ini tidak tersedia</p>
        </div>
      </div>
    )
  }

  // Prepare data for template rendering - flatten nested structure
  const detailMempelai = invitation.detail_mempelai || {}

  // Flatten nested data structure from database
  const brideGroomData = (detailMempelai['bride-groom'] as Record<string, unknown>) || {}
  const eventData = (invitation.detail_acara?.events as unknown[]) || []

  // Process events to format time display with timezone
  const processedEvents = eventData.map((event: unknown) => {
    const eventObj = event as { date?: string; start_time?: string; end_time?: string; timezone?: string; until_finished?: boolean; is_main_event?: boolean };
    const processedEvent = {
      ...eventObj,
      time_display: eventObj.until_finished
        ? `${eventObj.start_time || ''} ${eventObj.timezone || 'WIB'} s/d selesai`
        : `${eventObj.start_time || ''} - ${eventObj.end_time || ''} ${eventObj.timezone || 'WIB'}`.trim()
    };
    
    // Add formatted date display for event details
    if (eventObj.date) {
      (processedEvent as Record<string, unknown>).event_date_display = formatEventDate(eventObj.date)
    }
    
    return processedEvent;
  })

  // Find main event for countdown and header display
  const mainEvent = processedEvents.find((event: Record<string, unknown>) => (event as Record<string, unknown>).is_main_event) || processedEvents[0] || null

  // Add formatted date display to main event
  if (mainEvent && mainEvent.date) {
    (mainEvent as Record<string, unknown>).date_display = formatDateDisplay(mainEvent.date)
  }

  const templateData: Record<string, unknown> = {
    // Bride-groom data
    bride_nickname: (brideGroomData as Record<string, unknown>).bride_nickname || 'Nama Panggilan Wanita',
    bride_full_name: (brideGroomData as Record<string, unknown>).bride_full_name || 'Nama Lengkap Wanita',
    bride_parents: (brideGroomData as Record<string, unknown>).bride_parents || 'Nama Orangtua Wanita',
    bride_instagram: (brideGroomData as Record<string, unknown>).bride_instagram || '',
    bride_facebook: (brideGroomData as Record<string, unknown>).bride_facebook || '',
    bride_tiktok: (brideGroomData as Record<string, unknown>).bride_tiktok || '',
    groom_nickname: (brideGroomData as Record<string, unknown>).groom_nickname || 'Nama Panggilan Pria',
    groom_full_name: (brideGroomData as Record<string, unknown>).groom_full_name || 'Nama Lengkap Pria',
    groom_parents: (brideGroomData as Record<string, unknown>).groom_parents || 'Nama Orangtua Pria',
    groom_instagram: (brideGroomData as Record<string, unknown>).groom_instagram || '',
    groom_facebook: (brideGroomData as Record<string, unknown>).groom_facebook || '',
    groom_tiktok: (brideGroomData as Record<string, unknown>).groom_tiktok || '',
    bride_photo: (brideGroomData as Record<string, unknown>).bride_photo || '',
    groom_photo: (brideGroomData as Record<string, unknown>).groom_photo || '',

    // Event data with processed time
    events: processedEvents,

    // Main event for countdown and header display
    main_event: mainEvent,

    // Gallery data
    gallery: invitation.gallery,

    // Love story data
    love_story: invitation.love_story,

    // Gift box data
    gift_box: invitation.gift_box,

    // Backsound data
    backsound: invitation.backsound,
    music_url: invitation.music_url, // Add for backward compatibility

    // Live streaming data
    live_streaming: invitation.live_streaming,

    // Customization data
    customization: invitation.customization || {},

    // Template config for access to defaults
    template_config: template.config,

    // RSVP data - will be loaded via API call in template
    rsvp_guests: [],

    // Invitation ID for RSVP APIs
    invitation_id: invitation.id,

    // Guest information - from URL path
    guest: {
      id: guest.id,
      name: guest.guest_name,
      address: guest.guest_address,
      phone: guest.guest_phone,
      category: guest.guest_category
    }
  }

  const renderedHtml = renderTemplate(template.html, templateData)

  return (
    <div
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
      className="invitation-container"
      suppressHydrationWarning={true}
    />
  )
}
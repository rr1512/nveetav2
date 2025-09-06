import { getInvitationBySlug } from '@/lib/invitations'
import { getTemplate, renderTemplate, formatDateDisplay, formatEventDate } from '@/lib/templates'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'


interface PageProps {
  params: Promise<{ slug: string }>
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
  const { slug } = await params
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
      url: `${baseUrl}/${invitation.slug}`,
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

export default async function PublicInvitationPage({ params, searchParams }: PageProps & { searchParams?: Promise<{ [key: string]: string | string[] }> }) {
  const { slug } = await params
  const searchParamsData = await searchParams
  const invitation = await getInvitationBySlug(slug)

  // Extract guest information from URL params (if accessed via guest link)
  const guestId = searchParamsData?.guest as string
  const guestName = searchParamsData?.name as string
  const guestCategory = searchParamsData?.category as string

  let guestInfo = null
  if (guestId && guestName) {
    // Guest accessed via URL params
    guestInfo = {
      id: guestId,
      name: decodeURIComponent(guestName),
      category: guestCategory || 'general',
      address: '', // Add empty address for template consistency
      phone: ''    // Add empty phone for template consistency
    }
  } else {
    // Fallback for general invitation access
    guestInfo = {
      id: null,
      name: 'Tamu Undangan',
      category: 'general',
      address: '', // Empty address for fallback
      phone: ''    // Empty phone for fallback
    }
  }
  
  if (!invitation) {
    notFound()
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
    bride_photo: (brideGroomData as Record<string, unknown>).bride_photo || '',
    groom_nickname: (brideGroomData as Record<string, unknown>).groom_nickname || 'Nama Panggilan Pria',
    groom_full_name: (brideGroomData as Record<string, unknown>).groom_full_name || 'Nama Lengkap Pria',
    groom_parents: (brideGroomData as Record<string, unknown>).groom_parents || 'Nama Orangtua Pria',
    groom_instagram: (brideGroomData as Record<string, unknown>).groom_instagram || '',
    groom_facebook: (brideGroomData as Record<string, unknown>).groom_facebook || '',
    groom_tiktok: (brideGroomData as Record<string, unknown>).groom_tiktok || '',
    groom_photo: (brideGroomData as Record<string, unknown>).groom_photo || '',

    // Event data with processed time
    events: processedEvents,

    // Main event for countdown and header display
    main_event: mainEvent,

    // Gallery data with titles for lightbox
    gallery: invitation.gallery ? {
      ...invitation.gallery,
      photos: Array.isArray(invitation.gallery.photos) ? invitation.gallery.photos.map((photo: Record<string, unknown>, index: number) => ({
        url: (photo as Record<string, unknown>).url || photo,
        title: (photo as Record<string, unknown>).title || `Gallery Image ${index + 1}`
      })) : [],
      videos: Array.isArray(invitation.gallery.videos) ? invitation.gallery.videos.map((video: Record<string, unknown>, index: number) => ({
        url: (video as Record<string, unknown>).url || video,
        title: (video as Record<string, unknown>).title || `Gallery Video ${index + 1}`
      })) : []
    } : null,

    // Love story data
    love_story: invitation.love_story,

    // Gift box data
    gift_box: invitation.gift_box,

    // Backsound data - Debug
    backsound: invitation.backsound || {
      url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
      title: 'Wedding Backsound'
    },
    music_url: invitation.music_url, // Add for backward compatibility

    // Live streaming data
    live_streaming: invitation.live_streaming,

    // Customization data
    customization: invitation.customization || {},

    // Template config for access to defaults
    template_config: template.config,

    // Wishes data - fetch approved wishes for this invitation
    wishes: [], // Will be loaded via API call in template

    // RSVP data - will be loaded via API call in template
    rsvp_guests: [],

    // Invitation ID for wishes and RSVP APIs
    invitation_id: invitation.id,

    // Guest information (if accessed via guest link)
    guest: guestInfo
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
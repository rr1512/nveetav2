'use client'

<<<<<<< HEAD
import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Users, Eye, Share2, ExternalLink, Calendar, Image, Heart, Gift, Music, Monitor, Palette } from 'lucide-react'
import { toast } from 'sonner'
import { getTemplate } from '@/lib/templates'
=======
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Users, Eye, Share2, ExternalLink, Calendar, Image, Heart, Gift, Music, Monitor } from 'lucide-react'
import { toast } from 'sonner'
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
import BrideGroomPopup from './popups/BrideGroomPopup'
import EventDetailsPopup from './popups/EventDetailsPopup'
import GalleryPopup from './popups/GalleryPopup'
import LoveStoryPopup from './popups/LoveStoryPopup'
import GiftBoxPopup from './popups/GiftBoxPopup'
import BacksoundPopup from './popups/BacksoundPopup'
import LiveStreamingPopup from './popups/LiveStreamingPopup'
<<<<<<< HEAD
import CustomizationPopup from './popups/CustomizationPopup'
import SettingsPopup from './popups/SettingsPopup'
import ThemePopup from './popups/ThemePopup'
=======
import SettingsPopup from './popups/SettingsPopup'
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257

interface Invitation {
  id: string
  title: string
  slug: string
  template_name: string
  detail_mempelai: Record<string, unknown>
  detail_acara?: Record<string, unknown>
  gallery?: Record<string, unknown>
  music_url?: string
  love_story?: unknown[]
  gift_box?: Record<string, unknown>
  backsound?: string | Record<string, unknown>
  live_streaming?: Record<string, unknown>
  settings?: Record<string, unknown>
<<<<<<< HEAD
  customization?: Record<string, unknown>
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
  is_published: boolean
  views_count: number
  created_at: string
  updated_at: string
}

interface Template {
  config: Record<string, unknown>
}

interface User {
  id: string
  email: string
  name?: string
}

interface ManageInvitationClientProps {
  user: User
  invitation: Invitation
  template: Template
}

<<<<<<< HEAD
export default function ManageInvitationClient({ user, invitation: initialInvitation, template }: ManageInvitationClientProps) {
=======
export default function ManageInvitationClient({ user, invitation, template }: ManageInvitationClientProps) {
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
  const [activePopup, setActivePopup] = useState<string | null>(null)
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')

<<<<<<< HEAD
  // Use state for invitation to enable real-time updates
  const [invitation, setInvitation] = useState(initialInvitation)
  const invitationUrl = `${baseUrl}/${invitation.slug}`

  // Use nested structure directly - no more flattening needed
  const brideGroomData = useMemo(() => {
    return (invitation.detail_mempelai as Record<string, unknown>)?.['bride-groom'] as Record<string, unknown> || {}
  }, [invitation.detail_mempelai])
=======
  const invitationUrl = `${baseUrl}/${invitation.slug}`

  const [invitationData, setInvitationData] = useState(() => {
    // Flatten the nested detail_mempelai data for UI
    const detail = (invitation.detail_mempelai as Record<string, unknown>) || {}
    const brideGroom = (detail['bride-groom'] as Record<string, unknown>) || {}
    return {
      // Bride (Wanita)
      bride_nickname: (brideGroom.bride_nickname as string) || '',
      bride_full_name: (brideGroom.bride_full_name as string) || '',
      bride_parents: (brideGroom.bride_parents as string) || '',
      bride_instagram: (brideGroom.bride_instagram as string) || '',
      bride_facebook: (brideGroom.bride_facebook as string) || '',
      bride_tiktok: (brideGroom.bride_tiktok as string) || '',
      bride_photo: (brideGroom.bride_photo as string) || '',

      // Groom (Pria)
      groom_nickname: (brideGroom.groom_nickname as string) || '',
      groom_full_name: (brideGroom.groom_full_name as string) || '',
      groom_parents: (brideGroom.groom_parents as string) || '',
      groom_instagram: (brideGroom.groom_instagram as string) || '',
      groom_facebook: (brideGroom.groom_facebook as string) || '',
      groom_tiktok: (brideGroom.groom_tiktok as string) || '',
      groom_photo: (brideGroom.groom_photo as string) || '',
    }
  })
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257

  const handlePublish = async () => {
    try {
      const response = await fetch(`/api/invitations/${invitation.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          is_published: !invitation.is_published
        }),
      })

      if (response.ok) {
<<<<<<< HEAD
        // Update local state instead of reloading
        setInvitation(prev => ({ ...prev, is_published: !prev.is_published }))
        toast.success(invitation.is_published ? 'Undangan berhasil di-unpublish' : 'Undangan berhasil di-publish')
=======
        toast.success(invitation.is_published ? 'Undangan berhasil di-unpublish' : 'Undangan berhasil di-publish')
        window.location.reload()
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
      } else {
        toast.error('Gagal update status publish')
      }
    } catch (error) {
      toast.error('Gagal update status publish')
    }
  }

  const handleDataUpdate = async (section: string, data: string | Record<string, unknown>) => {
    const updatePayload: Record<string, unknown> = {}

    if (section === 'bride-groom') {
<<<<<<< HEAD
=======
      // Update flattened data for UI
      const typedData = data as {
        bride_nickname?: string;
        bride_full_name?: string;
        bride_parents?: string;
        bride_instagram?: string;
        bride_facebook?: string;
        bride_tiktok?: string;
        bride_photo?: string;
        groom_nickname?: string;
        groom_full_name?: string;
        groom_parents?: string;
        groom_instagram?: string;
        groom_facebook?: string;
        groom_tiktok?: string;
        groom_photo?: string;
      };
      const updatedData = {
        ...invitationData,
        // Bride (Wanita)
        bride_nickname: typedData.bride_nickname || '',
        bride_full_name: typedData.bride_full_name || '',
        bride_parents: typedData.bride_parents || '',
        bride_instagram: typedData.bride_instagram || '',
        bride_facebook: typedData.bride_facebook || '',
        bride_tiktok: typedData.bride_tiktok || '',
        bride_photo: typedData.bride_photo || '',

        // Groom (Pria)
        groom_nickname: typedData.groom_nickname || '',
        groom_full_name: typedData.groom_full_name || '',
        groom_parents: typedData.groom_parents || '',
        groom_instagram: typedData.groom_instagram || '',
        groom_facebook: typedData.groom_facebook || '',
        groom_tiktok: typedData.groom_tiktok || '',
        groom_photo: typedData.groom_photo || '',
      }
      setInvitationData(updatedData)

>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
      // Save nested structure to database
      const currentDetailMempelai = invitation.detail_mempelai || {}
      updatePayload.detail_mempelai = {
        ...currentDetailMempelai,
        'bride-groom': data
      }
    } else if (section === 'event-details') {
      // Save event details to detail_acara column
      updatePayload.detail_acara = data
    } else if (section === 'gallery') {
      // Save gallery data to gallery column
      const galleryData = typeof data === 'object' && data !== null ? data : {}
      updatePayload.gallery = (galleryData as Record<string, unknown>).gallery
    } else if (section === 'love-story') {
      // Save love story data to love_story column
      const loveStoryData = typeof data === 'object' && data !== null ? data : {}
      updatePayload.love_story = (loveStoryData as Record<string, unknown>).love_story
    } else if (section === 'gift-box') {
      // Save gift box data to gift_box column
      updatePayload.gift_box = data
    } else if (section === 'backsound') {
      // Save backsound URL directly
      const backsoundUrl = typeof data === 'string' ? data : ''
      updatePayload.backsound = backsoundUrl
      // Also update music_url for backward compatibility
      updatePayload.music_url = backsoundUrl
    } else if (section === 'live-streaming') {
      // Save live streaming data to live_streaming column
      updatePayload.live_streaming = data
<<<<<<< HEAD
    } else if (section === 'customization') {
      // Save customization data to customization column
      updatePayload.customization = data
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
    }

    try {
      const response = await fetch(`/api/invitations/${invitation.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatePayload),
      })

      if (response.ok) {
<<<<<<< HEAD
        // Update local invitation state with new data
        const updatedInvitation = { ...invitation }

        if (section === 'bride-groom') {
          updatedInvitation.detail_mempelai = {
            ...(updatedInvitation.detail_mempelai as Record<string, unknown>),
            'bride-groom': data
          }
        } else if (section === 'event-details') {
          updatedInvitation.detail_acara = data as Record<string, unknown>
        } else if (section === 'gallery') {
          const galleryData = typeof data === 'object' && data !== null ? data : {}
          updatedInvitation.gallery = (galleryData as Record<string, unknown>).gallery as Record<string, unknown>
        } else if (section === 'love-story') {
          const loveStoryData = typeof data === 'object' && data !== null ? data : {}
          updatedInvitation.love_story = (loveStoryData as Record<string, unknown>).love_story as unknown[]
        } else if (section === 'gift-box') {
          updatedInvitation.gift_box = data as Record<string, unknown>
        } else if (section === 'backsound') {
          const backsoundUrl = typeof data === 'string' ? data : ''
          updatedInvitation.backsound = backsoundUrl as string
          updatedInvitation.music_url = backsoundUrl as string // For backward compatibility
        } else if (section === 'live-streaming') {
          updatedInvitation.live_streaming = data as Record<string, unknown>
        } else if (section === 'customization') {
          updatedInvitation.customization = data as Record<string, unknown>
        }

        setInvitation(updatedInvitation)
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
        toast.success('Data berhasil disimpan!')
      } else {
        toast.error('Gagal menyimpan data')
      }
    } catch (error) {
      toast.error('Gagal menyimpan data')
    }
  }

<<<<<<< HEAD
  const handleTemplateChange = async (templatePath: string) => {
    try {
      const templateName = templatePath.replace('src/templates/', '')
      
      const response = await fetch(`/api/invitations/${invitation.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          template_name: templateName
        }),
      })

      if (response.ok) {
        // Update local invitation state
        setInvitation(prev => ({ ...prev, template_name: templateName }))
        toast.success('Template berhasil diubah!')
      } else {
        toast.error('Gagal mengubah template')
      }
    } catch (error) {
      console.error('Error changing template:', error)
      toast.error('Gagal mengubah template')
    }
  }

=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
  const sections = [
    {
      id: 'bride-groom',
      title: 'Detail Mempelai',
      icon: Users,
      description: 'Informasi lengkap mempelai pria dan wanita beserta foto',
      color: 'bg-blue-50 border-blue-200',
<<<<<<< HEAD
      isCompleted: !!(brideGroomData.bride_nickname && brideGroomData.groom_nickname && brideGroomData.bride_full_name && brideGroomData.groom_full_name && brideGroomData.bride_photo && brideGroomData.groom_photo)
=======
      isCompleted: !!(invitationData.bride_nickname && invitationData.groom_nickname && invitationData.bride_full_name && invitationData.groom_full_name && invitationData.bride_photo && invitationData.groom_photo)
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
    },
    {
      id: 'event-details',
      title: 'Detail Acara',
      icon: Calendar,
      description: 'Jadwal dan lokasi acara pernikahan',
      color: 'bg-green-50 border-green-200',
      isCompleted: !!(invitation.detail_acara && (invitation.detail_acara as { events?: unknown[] }).events && ((invitation.detail_acara as { events?: unknown[] }).events as unknown[]).length > 0)
    },
    {
      id: 'gallery',
      title: 'Gallery',
      icon: Image,
      description: 'Foto dan video kenangan pernikahan',
      color: 'bg-purple-50 border-purple-200',
      isCompleted: !!(invitation.gallery && (((invitation.gallery as { photos?: unknown[] }).photos && ((invitation.gallery as { photos?: unknown[] }).photos as unknown[]).length > 0) || ((invitation.gallery as { videos?: unknown[] }).videos && ((invitation.gallery as { videos?: unknown[] }).videos as unknown[]).length > 0)))
    },
    {
      id: 'love-story',
      title: 'Cerita Cinta',
      icon: Heart,
      description: 'Kisah cinta Anda dalam paragraf atau timeline dengan gambar',
      color: 'bg-red-50 border-red-200',
      isCompleted: !!(invitation.love_story && typeof invitation.love_story === 'object' && !Array.isArray(invitation.love_story) && (
        ((invitation.love_story as { mode?: string; content?: unknown; image?: string }).mode === 'paragraph' && typeof (invitation.love_story as { mode?: string; content?: unknown; image?: string }).content === 'string' && String((invitation.love_story as { mode?: string; content?: unknown; image?: string }).content).trim()) ||
        ((invitation.love_story as { mode?: string; content?: unknown; image?: string }).mode === 'timeline' && Array.isArray((invitation.love_story as { mode?: string; content?: unknown; image?: string }).content) && ((invitation.love_story as { mode?: string; content?: unknown; image?: string }).content as unknown[]).length > 0)
      )) || (invitation.love_story && (invitation.love_story as { mode?: string; content?: unknown; image?: string }).image)
    },
    {
      id: 'gift-box',
      title: 'Gift Box',
      icon: Gift,
      description: 'Informasi rekening bank dan alamat pengiriman kado',
      color: 'bg-green-50 border-green-200',
      isCompleted: !!(invitation.gift_box && (
        ((invitation.gift_box as { bankAccounts?: unknown[] }).bankAccounts && ((invitation.gift_box as { bankAccounts?: unknown[] }).bankAccounts as unknown[]).length > 0) ||
        ((invitation.gift_box as { addresses?: unknown[] }).addresses && ((invitation.gift_box as { addresses?: unknown[] }).addresses as unknown[]).length > 0)
      ))
    },
    {
      id: 'backsound',
      title: 'Backsound',
      icon: Music,
      description: 'Musik latar untuk undangan digital',
      color: 'bg-purple-50 border-purple-200',
      isCompleted: !!(invitation.backsound || invitation.music_url)
    },
    {
      id: 'live-streaming',
      title: 'Live Streaming',
      icon: Monitor,
      description: 'Platform streaming untuk acara pernikahan',
      color: 'bg-indigo-50 border-indigo-200',
      isCompleted: !!(invitation.live_streaming && (invitation.live_streaming as { platforms?: unknown[] }).platforms && ((invitation.live_streaming as { platforms?: unknown[] }).platforms as unknown[]).length > 0)
    },
    {
      id: 'guests',
      title: 'Daftar Tamu',
      icon: Users,
      description: 'Kelola daftar tamu undangan dan informasi RSVP',
      color: 'bg-orange-50 border-orange-200',
      isCompleted: false, // Always show as this is for managing guests
      isExternalLink: true,
      externalUrl: `${baseUrl}/invitations/${invitation.id}/guests`
    },
    {
<<<<<<< HEAD
      id: 'theme',
      title: 'Tema Template',
      icon: Palette,
      description: 'Pilih template untuk mengubah tampilan undangan',
      color: 'bg-violet-50 border-violet-200',
      isCompleted: true // Always completed since template is required
    },
    {
      id: 'customization',
      title: 'Customisasi',
      icon: Image,
      description: 'Sesuaikan tampilan undangan dengan gambar dan dekorasi',
      color: 'bg-pink-50 border-pink-200',
      isCompleted: !!(invitation.customization && Object.keys(invitation.customization).length > 0)
    },
    {
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
      id: 'settings',
      title: 'Pengaturan',
      icon: Share2,
      description: 'Pengaturan SEO, meta tags, dan sharing sosial media',
      color: 'bg-cyan-50 border-cyan-200',
      isCompleted: !!(invitation.settings && (invitation.settings.title || invitation.settings.description || invitation.settings.og_image))
    },
  ]

  const renderPopup = () => {
    switch (activePopup) {
      case 'bride-groom':
        return (
          <BrideGroomPopup
<<<<<<< HEAD
            key={`bride-groom-${JSON.stringify(brideGroomData)}`}
            data={brideGroomData}
=======
            key={`bride-groom-${JSON.stringify(invitationData)}`}
            data={invitationData}
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
            onSave={(data: Record<string, unknown>) => handleDataUpdate('bride-groom', data)}
            onClose={() => setActivePopup(null)}
          />
        )
      case 'event-details':
        return (
          <EventDetailsPopup
            key={`event-details-${JSON.stringify(invitation.detail_acara || {})}`}
            data={invitation.detail_acara || {}}
            onSave={(data: Record<string, unknown>) => handleDataUpdate('event-details', data)}
            onClose={() => setActivePopup(null)}
          />
        )
      case 'gallery':
        return (
          <GalleryPopup
            key={`gallery-${JSON.stringify(invitation.gallery || {})}`}
            data={invitation.gallery || {}}
            onSave={(data: Record<string, unknown>) => handleDataUpdate('gallery', data)}
            onClose={() => setActivePopup(null)}
          />
        )
      case 'love-story':
        return (
          <LoveStoryPopup
            key={`love-story-${JSON.stringify(invitation.love_story || {})}`}
            data={(typeof invitation.love_story === 'object' && !Array.isArray(invitation.love_story) ? invitation.love_story : {}) as Record<string, unknown>}
            onSave={(data: Record<string, unknown>) => handleDataUpdate('love-story', data)}
            onClose={() => setActivePopup(null)}
          />
        )
      case 'gift-box':
        return (
          <GiftBoxPopup
            key={`gift-box-${JSON.stringify(invitation.gift_box || {})}`}
            data={invitation.gift_box || {}}
            onSave={(data: Record<string, unknown>) => handleDataUpdate('gift-box', data)}
            onClose={() => setActivePopup(null)}
          />
        )
      case 'backsound':
        return (
          <BacksoundPopup
            key={`backsound-${JSON.stringify(invitation.backsound || {})}`}
            data={invitation.backsound || {}}
            onSave={(data: string | Record<string, unknown>) => handleDataUpdate('backsound', data)}
            onClose={() => setActivePopup(null)}
          />
        )
      case 'live-streaming':
        return (
          <LiveStreamingPopup
            key={`live-streaming-${JSON.stringify(invitation.live_streaming || {})}`}
            data={invitation.live_streaming || {}}
            onSave={(data: string | Record<string, unknown>) => handleDataUpdate('live-streaming', data)}
            onClose={() => setActivePopup(null)}
          />
        )
<<<<<<< HEAD
      case 'customization':
        return (
          <CustomizationPopup
            key={`customization-${JSON.stringify(invitation.customization || {})}`}
            data={invitation.customization || {}}
            template={template}
            onSave={(customization: Record<string, unknown>) => handleDataUpdate('customization', customization)}
            onClose={() => setActivePopup(null)}
          />
        )
      case 'theme':
        return (
          <ThemePopup
            isOpen={true}
            currentTemplate={`src/templates/${invitation.template_name}`}
            onTemplateChange={handleTemplateChange}
            onClose={() => setActivePopup(null)}
          />
        )
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
      case 'settings':
        return (
          <SettingsPopup
            key={`settings-${JSON.stringify(invitation.settings || {})}`}
            isOpen={true}
            invitationId={invitation.id}
            currentSettings={invitation.settings || {}}
            onSave={(settings: Record<string, unknown>) => {
<<<<<<< HEAD
              // Update local invitation state with new settings
              setInvitation(prev => ({ ...prev, settings }))
=======
              // Update local state
              // Note: We don't need to update local state for settings as it's handled via API
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
              toast.success('Pengaturan berhasil disimpan!')
            }}
            onClose={() => setActivePopup(null)}
          />
        )

      default:
        return null
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Link berhasil disalin!')
    } catch (error) {
      toast.error('Gagal menyalin link')
    }
  }

  return (
<<<<<<< HEAD
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{invitation.title}</h1>
            <p className="text-gray-600 mt-1">Kelola undangan digital Anda</p>
          </div>
          <div className="flex items-center space-x-3">
            <Badge variant={invitation.is_published ? 'default' : 'secondary'}>
              {invitation.is_published ? 'Published' : 'Draft'}
            </Badge>
            <Button
              onClick={handlePublish}
              variant={invitation.is_published ? 'outline' : 'default'}
            >
              {invitation.is_published ? 'Unpublish' : 'Publish'}
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Views</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{invitation.views_count}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Template</CardTitle>
            <ExternalLink className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(template.config as { title?: string })?.title || 'Template'}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
            <Share2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{invitation.is_published ? 'Online' : 'Offline'}</div>
          </CardContent>
        </Card>
      </div>

      {/* Public Link */}
      {invitation.is_published && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Link Undangan</CardTitle>
            <CardDescription>
              Bagikan link ini kepada tamu undangan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <code className="flex-1 p-2 bg-gray-100 rounded text-sm">
                {invitationUrl}
              </code>
              <Button
                onClick={() => copyToClipboard(invitationUrl)}
                variant="outline"
                size="sm"
              >
                Salin
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Preview Link */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Preview Undangan</CardTitle>
          <CardDescription>
            Klik link di bawah untuk melihat preview undangan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            asChild
            variant="outline"
            className="w-full"
          >
            <a
              href={`/api/invitations/${invitation.id}/preview`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Eye className="mr-2 h-4 w-4" />
              Buka Preview Undangan
            </a>
          </Button>
        </CardContent>
      </Card>

      {/* Management Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sections.map((section) => {
          const Icon = section.icon
          return (
            <Card
              key={section.id}
              className={`cursor-pointer transition-all hover:shadow-md ${section.color} ${
                section.isCompleted ? 'ring-2 ring-green-200' : ''
              }`}
              onClick={(e) => {
                e.preventDefault()

                if (section.isExternalLink) {
                  const url = section.externalUrl

                  // Validate URL format
                  if (url && url !== '#') {
                    try {
                      const urlObj = new URL(url)
                      window.location.href = url
                    } catch (error) {
                      alert(`URL tidak valid: ${url}`)
                    }
                  }
                } else {
                  setActivePopup(section.id)
                }
              }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Icon className="h-8 w-8 text-gray-600" />
                  {section.isCompleted && (
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  )}
                </div>
                <CardTitle className="text-lg">{section.title}</CardTitle>
                <CardDescription>{section.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline">
                  {section.isExternalLink ? 'Kelola Tamu' : (section.isCompleted ? 'Edit' : 'Isi Data')}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Popups */}
      {renderPopup()}
=======
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{invitation.title}</h1>
              <p className="text-gray-600 mt-1">Kelola undangan digital Anda</p>
            </div>
            <div className="flex items-center space-x-3">
              <Badge variant={invitation.is_published ? 'default' : 'secondary'}>
                {invitation.is_published ? 'Published' : 'Draft'}
              </Badge>
              <Button
                onClick={handlePublish}
                variant={invitation.is_published ? 'outline' : 'default'}
              >
                {invitation.is_published ? 'Unpublish' : 'Publish'}
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{invitation.views_count}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Template</CardTitle>
              <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(template.config as { title?: string })?.title || 'Template'}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
              <Share2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{invitation.is_published ? 'Online' : 'Offline'}</div>
            </CardContent>
          </Card>
        </div>

        {/* Public Link */}
        {invitation.is_published && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Link Undangan</CardTitle>
              <CardDescription>
                Bagikan link ini kepada tamu undangan
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <code className="flex-1 p-2 bg-gray-100 rounded text-sm">
                  {invitationUrl}
                </code>
                <Button
                  onClick={() => copyToClipboard(invitationUrl)}
                  variant="outline"
                  size="sm"
                >
                  Salin
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Preview Link */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Preview Undangan</CardTitle>
            <CardDescription>
              Klik link di bawah untuk melihat preview undangan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              asChild
              variant="outline"
              className="w-full"
            >
              <a
                href={`/api/invitations/${invitation.id}/preview`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Eye className="mr-2 h-4 w-4" />
                Buka Preview Undangan
              </a>
            </Button>
          </CardContent>
        </Card>

        {/* Management Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.map((section) => {
            const Icon = section.icon
            return (
              <Card
                key={section.id}
                className={`cursor-pointer transition-all hover:shadow-md ${section.color} ${
                  section.isCompleted ? 'ring-2 ring-green-200' : ''
                }`}
                onClick={(e) => {
                  e.preventDefault()

                  if (section.isExternalLink) {
                    const url = section.externalUrl

                    // Validate URL format
                    if (url && url !== '#') {
                      try {
                        const urlObj = new URL(url)
                        window.location.href = url
                      } catch (error) {
                        alert(`URL tidak valid: ${url}`)
                      }
                    }
                  } else {
                    setActivePopup(section.id)
                  }
                }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Icon className="h-8 w-8 text-gray-600" />
                    {section.isCompleted && (
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    )}
                  </div>
                  <CardTitle className="text-lg">{section.title}</CardTitle>
                  <CardDescription>{section.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" variant="outline">
                    {section.isExternalLink ? 'Kelola Tamu' : (section.isCompleted ? 'Edit' : 'Isi Data')}
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Popups */}
        {renderPopup()}
      </div>
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
    </div>
  )
}
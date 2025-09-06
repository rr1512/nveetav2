import { NextRequest, NextResponse } from 'next/server'
import { getTemplate, renderTemplate } from '@/lib/templates'

// GET /api/templates/[id]/preview - Preview template with sample data
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const template = getTemplate(id)

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 })
    }

    // Use sample data for preview
    const sampleData = {
      title: 'Preview Undangan',
      event_type: 'Undangan Pernikahan',
      subtitle: 'Dengan senang hati kami mengundang Anda',
      bride_name: 'Sarah',
      groom_name: 'John',
      event_date: '25 Desember 2024',
      event_time: '10:00 WIB',
      venue_name: 'Gedung Serbaguna',
      venue_address: 'Jl. Contoh No. 123, Jakarta',
      message: 'Kehadiran Anda adalah kebahagiaan bagi kami',
      cover_image: '/templates/classic-wedding/thumbnail.jpg',
      gallery: [
        `/templates/${id}/gallery-1.jpg`,
        `/templates/${id}/gallery-2.jpg`,
        `/templates/${id}/gallery-3.jpg`,
        `/templates/${id}/thumbnail.jpg`
      ]
    }

    const renderedHtml = renderTemplate(template.html, sampleData)

    return new NextResponse(renderedHtml, {
      headers: {
        'Content-Type': 'text/html',
      },
    })
  } catch (error) {
    console.error('Error previewing template:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/templates/[id]/preview - Preview template with custom data
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const template = getTemplate(id)

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 })
    }

    const { data } = await request.json()

    // Use sample data if no data provided, merge with provided data
    const sampleData = {
      title: 'Preview Undangan',
      event_type: 'Undangan Pernikahan',
      subtitle: 'Dengan senang hati kami mengundang Anda',
      bride_name: 'Sarah',
      groom_name: 'John',
      event_date: '25 Desember 2024',
      event_time: '10:00 WIB',
      venue_name: 'Gedung Serbaguna',
      venue_address: 'Jl. Contoh No. 123, Jakarta',
      message: 'Kehadiran Anda adalah kebahagiaan bagi kami',
      cover_image: '/templates/classic-wedding/thumbnail.jpg',
      gallery: data.gallery || [
        `/templates/${id}/gallery-1.jpg`,
        `/templates/${id}/gallery-2.jpg`,
        `/templates/${id}/gallery-3.jpg`,
        `/templates/${id}/thumbnail.jpg`
      ],
      ...data
    }

    const renderedHtml = renderTemplate(template.html, sampleData)

    return new NextResponse(renderedHtml, {
      headers: {
        'Content-Type': 'text/html',
      },
    })
  } catch (error) {
    console.error('Error previewing template:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
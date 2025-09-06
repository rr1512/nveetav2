import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { uploadFileToR2 } from '@/lib/r2-client'

// POST /api/files/backsound - Upload backsound file
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const folder = (formData.get('folder') as string) || 'backsounds'

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file type for audio
    const allowedTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a']
    const maxSize = 50 * 1024 * 1024 // 50MB for audio files

    if (!allowedTypes.includes(file.type) && !file.type.startsWith('audio/')) {
      return NextResponse.json({
        error: 'File type not allowed. Only audio files are supported.'
      }, { status: 400 })
    }

    if (file.size > maxSize) {
      return NextResponse.json({
        error: 'File size too large. Maximum size is 50MB.'
      }, { status: 400 })
    }

    // Generate unique filename
    const timestamp = Date.now()
    const fileExtension = file.name.split('.').pop()
    const filename = `${folder}/${timestamp}-${Math.random().toString(36).substring(2, 15)}.${fileExtension}`

    // Upload to R2 Cloudflare
    const r2Url = await uploadFileToR2(file, filename)

    if (!r2Url) {
      return NextResponse.json({
        error: 'Failed to upload file'
      }, { status: 500 })
    }

    return NextResponse.json({
      id: filename, // Use filename as ID for simplicity
      url: r2Url,
      filename,
      originalName: file.name,
      type: 'audio'
    }, { status: 201 })

  } catch (error) {
    console.error('Error uploading backsound file:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
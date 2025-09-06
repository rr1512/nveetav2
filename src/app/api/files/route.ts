import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getUserFiles, uploadToR2, createFileRecord } from '@/lib/files'

// GET /api/files - Get user's files
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const { searchParams } = new URL(request.url)
    const fileType = searchParams.get('type') || undefined
    
    const files = await getUserFiles(user.id, fileType)
    
    return NextResponse.json({ files })
  } catch (error) {
    console.error('Error fetching files:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/files - Upload file to R2
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }
    
    // Validate file type and size
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    const maxSize = 5 * 1024 * 1024 // 5MB
    
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ 
        error: 'File type not allowed. Only JPEG, PNG, WebP, and GIF are supported.' 
      }, { status: 400 })
    }
    
    if (file.size > maxSize) {
      return NextResponse.json({ 
        error: 'File size too large. Maximum size is 5MB.' 
      }, { status: 400 })
    }
    
    // Upload to R2 Cloudflare
    const uploadResult = await uploadToR2(file, user.id)

    if (!uploadResult) {
      return NextResponse.json({
        error: 'Failed to upload file'
      }, { status: 500 })
    }
    
    // Create file record in database
    const fileRecord = await createFileRecord(
      user.id,
      uploadResult.filename,
      file.name,
      'image', // For now, assume all uploads are images
      file.size,
      uploadResult.url
    )
    
    if (!fileRecord) {
      return NextResponse.json({ error: 'Failed to create file record' }, { status: 500 })
    }
    
    return NextResponse.json({ file: fileRecord }, { status: 201 })
  } catch (error) {
    console.error('Error uploading file:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
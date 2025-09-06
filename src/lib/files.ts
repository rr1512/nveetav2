import { supabaseAdmin } from './supabase-admin'
import { uploadFileToR2 } from './r2-client'
import type { FileRecord } from './supabase'

// Create file record in database
export async function createFileRecord(
  userId: string,
  filename: string,
  originalName: string,
  fileType: 'image' | 'video' | 'document',
  fileSize: number,
  r2Url: string
): Promise<FileRecord | null> {
  try {
    const { data, error } = await supabaseAdmin
      .from('files')
      .insert([{
        user_id: userId,
        filename,
        original_name: originalName,
        file_type: fileType,
        file_size: fileSize,
        r2_url: r2Url
      }])
      .select()
      .single()
    
    if (error) throw error
    return data as FileRecord
  } catch (error) {
    console.error('Error creating file record:', error)
    return null
  }
}

// Get user files
export async function getUserFiles(userId: string, fileType?: string): Promise<FileRecord[]> {
  try {
    let query = supabaseAdmin
      .from('files')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (fileType) {
      query = query.eq('file_type', fileType)
    }
    
    const { data, error } = await query
    
    if (error) throw error
    return data as FileRecord[]
  } catch (error) {
    console.error('Error fetching user files:', error)
    return []
  }
}

// Delete file record
export async function deleteFileRecord(id: string, userId: string): Promise<boolean> {
  try {
    const { error } = await supabaseAdmin
      .from('files')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
    
    if (error) throw error
    return true
  } catch (error) {
    console.error('Error deleting file record:', error)
    return false
  }
}

// Get file by ID
export async function getFileById(id: string): Promise<FileRecord | null> {
  try {
    const { data, error } = await supabaseAdmin
      .from('files')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data as FileRecord
  } catch (error) {
    console.error('Error fetching file:', error)
    return null
  }
}

// R2 Cloudflare integration
export async function uploadToR2(
  file: File,
  userId: string
): Promise<{ url: string; filename: string } | null> {
  try {
    const timestamp = Date.now()
    const fileExtension = file.name.split('.').pop()
    const filename = `${userId}/${timestamp}-${Math.random().toString(36).substring(2, 15)}.${fileExtension}`

    // Upload to R2 Cloudflare
    const r2Url = await uploadFileToR2(file, filename)



    return {
      url: r2Url,
      filename
    }
  } catch (error) {
    console.error('R2 upload error:', error)
    return null
  }
}

// TODO: Delete from R2
export async function deleteFromR2(filename: string): Promise<boolean> {
  // Placeholder for R2 integration

  return true
}

// Simplified upload function for gallery
export async function uploadFile(file: File, folder: string = 'gallery'): Promise<{ id: string; url: string; filename: string } | null> {
  try {
    // For now, we'll use a simple approach without database record for gallery
    const timestamp = Date.now()
    const fileExtension = file.name.split('.').pop()
    const filename = `${folder}/${timestamp}-${Math.random().toString(36).substring(2, 15)}.${fileExtension}`

    // Upload to R2 Cloudflare
    const r2Url = await uploadFileToR2(file, filename)



    return {
      id: filename, // Use filename as ID for simplicity
      url: r2Url,
      filename
    }
  } catch (error) {
    console.error('Gallery upload error:', error)
    return null
  }
}

// Simplified delete function for gallery
export async function deleteFile(filename: string): Promise<boolean> {
  try {
    // Delete from R2
    const success = await deleteFromR2(filename)

    return success
  } catch (error) {
    console.error('Gallery delete error:', error)
    return false
  }
}
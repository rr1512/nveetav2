import { S3Client } from '@aws-sdk/client-s3'

// R2 Client configuration for Cloudflare
export const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT || `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
  },
  forcePathStyle: true, // Important for R2 compatibility
})

export const BUCKET_NAME = process.env.R2_BUCKET_NAME || 'nveeta-uploads'

export async function uploadFileToR2(
  file: File,
  filename: string
): Promise<string> {
  try {
    // Convert File to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Check if R2 credentials are properly configured
    if (!process.env.R2_ACCESS_KEY_ID || !process.env.R2_SECRET_ACCESS_KEY ||
        !process.env.R2_ACCOUNT_ID || !process.env.R2_BUCKET_NAME) {
      console.warn('R2 credentials not configured, using mock upload')
      const mockUrl = `https://your-r2-bucket.com/${filename}`

      return mockUrl
    }

    const { PutObjectCommand } = await import('@aws-sdk/client-s3')

    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: filename,
      Body: buffer,
      ContentType: file.type,
      // Note: R2 doesn't support ACL by default, files are private by default
      // You need to configure public access through Cloudflare dashboard
    })

    await r2Client.send(command)

    // Return the public URL
    const publicUrl = `${process.env.R2_PUBLIC_URL || `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`}/${filename}`



    return publicUrl
  } catch (error) {
    console.error('R2 upload error:', error)
    throw new Error('Failed to upload file to R2')
  }
}

export async function deleteFileFromR2(filename: string): Promise<void> {
  try {
    // For now, mock implementation


    /*
    const { DeleteObjectCommand } = await import('@aws-sdk/client-s3')

    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: filename,
    })

    await r2Client.send(command)
    */
  } catch (error) {
    console.error('R2 delete error:', error)
    throw new Error('Failed to delete file from R2')
  }
}
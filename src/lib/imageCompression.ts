import imageCompression from 'browser-image-compression'

export interface CompressionOptions {
  maxSizeMB?: number
  maxWidthOrHeight?: number
  useWebWorker?: boolean
  quality?: number
  preserveExif?: boolean
}

export interface CompressionResult {
  originalFile: File
  compressedFile: File
  originalSize: number
  compressedSize: number
  compressionRatio: number
}

/**
 * Compress image file with optimal settings for web
 */
export async function compressImage(
  file: File,
  options: CompressionOptions = {}
): Promise<CompressionResult> {
  const defaultOptions: CompressionOptions = {
    maxSizeMB: 2, // Maximum 2MB
    maxWidthOrHeight: 1600, // Maximum 1600px (as requested)
    useWebWorker: true,
    quality: 0.8, // 80% quality for good balance
    preserveExif: false, // Remove EXIF data for smaller size
    ...options
  }

  try {
    console.log(`📸 Compressing image: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)}MB)`)

    const compressedFile = await imageCompression(file, defaultOptions)

    const result: CompressionResult = {
      originalFile: file,
      compressedFile,
      originalSize: file.size,
      compressedSize: compressedFile.size,
      compressionRatio: ((file.size - compressedFile.size) / file.size) * 100
    }

    console.log(`✅ Compression complete: ${(compressedFile.size / 1024 / 1024).toFixed(2)}MB (${result.compressionRatio.toFixed(1)}% reduction)`)

    return result
  } catch (error) {
    console.error('❌ Image compression failed:', error)
    throw new Error('Gagal mengompres gambar')
  }
}

/**
 * Compress image specifically for OG images (social media)
 * Different settings optimized for social media sharing
 */
export async function compressImageForOG(file: File): Promise<CompressionResult> {
  return compressImage(file, {
    maxSizeMB: 1, // Smaller for OG (1MB max)
    maxWidthOrHeight: 1200, // OG images typically 1200x630
    quality: 0.85, // Slightly higher quality for OG
    preserveExif: false
  })
}

/**
 * Get image dimensions without loading full image
 */
export async function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)

    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight
      })
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Failed to load image'))
    }

    img.src = url
  })
}

/**
 * Validate image before compression
 */
export function validateImage(file: File, maxSizeMB: number = 10): { valid: boolean; error?: string } {
  // Check file type
  if (!file.type.startsWith('image/')) {
    return { valid: false, error: 'File harus berupa gambar' }
  }

  // Check file size
  const maxSizeBytes = maxSizeMB * 1024 * 1024
  if (file.size > maxSizeBytes) {
    return { valid: false, error: `Ukuran file maksimal ${maxSizeMB}MB` }
  }

  // Check supported formats
  const supportedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  if (!supportedTypes.includes(file.type.toLowerCase())) {
    return { valid: false, error: 'Format gambar tidak didukung. Gunakan JPG, PNG, atau WebP' }
  }

  return { valid: true }
}

/**
 * Batch compress multiple images
 */
export async function compressImages(
  files: File[],
  options?: CompressionOptions
): Promise<CompressionResult[]> {
  const results: CompressionResult[] = []

  for (const file of files) {
    try {
      const result = await compressImage(file, options)
      results.push(result)
    } catch (error) {
      console.error(`Failed to compress ${file.name}:`, error)
      // Skip failed compression, continue with others
    }
  }

  return results
}
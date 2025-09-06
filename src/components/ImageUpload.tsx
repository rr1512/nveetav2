'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { X, Upload, Image as ImageIcon } from 'lucide-react'
import { toast } from 'sonner'
<<<<<<< HEAD
import { compressImage, validateImage, type CompressionResult } from '@/lib/imageCompression'
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257

interface UploadedImage {
  id: string
  file: File
  url: string
  name: string
<<<<<<< HEAD
  originalSize?: number
  compressedSize?: number
  compressionRatio?: number
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
}

interface ImageUploadProps {
  onImagesChange: (images: UploadedImage[]) => void
  maxImages?: number
  maxSizeMB?: number
  initialImages?: string[]
}

export function ImageUpload({
  onImagesChange,
  maxImages = 5,
  maxSizeMB = 5,
  initialImages = []
}: ImageUploadProps) {
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Update uploadedImages when initialImages changes
  useEffect(() => {
    if (initialImages && initialImages.length > 0) {
      const initialUploadedImages = initialImages.map((url, index) => ({
        id: `initial-${index}`,
        file: new File([], `image-${index}`), // Placeholder file
        url,
        name: `Gambar ${index + 1}`
      }))
      setUploadedImages(initialUploadedImages)
    } else {
      setUploadedImages([])
    }
  }, [initialImages])

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    const newFiles = Array.from(files)
    const totalImages = uploadedImages.length + newFiles.length

    if (totalImages > maxImages) {
      toast.error(`Maksimal ${maxImages} gambar`)
      return
    }

<<<<<<< HEAD
    // Validate files using our new validation function
    const validationErrors: string[] = []
    newFiles.forEach(file => {
      const validation = validateImage(file, maxSizeMB)
      if (!validation.valid) {
        validationErrors.push(`${file.name}: ${validation.error}`)
      }
    })

    if (validationErrors.length > 0) {
      toast.error(validationErrors.join('\n'))
=======
    // Validate file types and sizes
    const invalidFiles = newFiles.filter(file => {
      const isValidType = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)
      const isValidSize = file.size <= maxSizeMB * 1024 * 1024
      return !isValidType || !isValidSize
    })

    if (invalidFiles.length > 0) {
      toast.error('Beberapa file tidak valid. Pastikan format gambar dan ukuran maksimal 5MB')
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
      return
    }

    setIsUploading(true)

    try {
<<<<<<< HEAD
      // Compress images before upload
      toast.info('🔧 Mengompres gambar...')

      const compressionPromises = newFiles.map(async (file) => {
        try {
          const result = await compressImage(file, {
            maxWidthOrHeight: 1600, // As requested
            maxSizeMB: 2,
            quality: 0.8
          })
          return result
        } catch (error) {
          console.warn(`Compression failed for ${file.name}, using original:`, error)
          // Return original file if compression fails
          return {
            originalFile: file,
            compressedFile: file,
            originalSize: file.size,
            compressedSize: file.size,
            compressionRatio: 0
          } as CompressionResult
        }
      })

      const compressionResults = await Promise.all(compressionPromises)

      // Show compression summary
      const totalOriginal = compressionResults.reduce((sum, r) => sum + r.originalSize, 0)
      const totalCompressed = compressionResults.reduce((sum, r) => sum + r.compressedSize, 0)
      const avgReduction = ((totalOriginal - totalCompressed) / totalOriginal) * 100

      if (avgReduction > 5) {
        toast.success(`📦 Kompresi selesai! Ukuran berkurang ${(avgReduction).toFixed(1)}%`)
      }

      // Upload compressed images
      const uploadPromises = compressionResults.map(async (result) => {
        const compressedFile = result.compressedFile

        // Create FormData for upload
        const formData = new FormData()
        formData.append('file', compressedFile)
=======
      const uploadPromises = newFiles.map(async (file) => {
        // Create FormData for upload
        const formData = new FormData()
        formData.append('file', file)
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257

        // Upload to our API (which will handle R2 storage)
        const response = await fetch('/api/files', {
          method: 'POST',
          body: formData,
        })

        if (!response.ok) {
          throw new Error('Upload failed')
        }

        const data = await response.json()

        return {
          id: data.file.id,
<<<<<<< HEAD
          file: compressedFile,
          url: data.file.r2_url,
          name: compressedFile.name,
          originalSize: result.originalSize,
          compressedSize: result.compressedSize,
          compressionRatio: result.compressionRatio
=======
          file,
          url: data.file.r2_url,
          name: file.name
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
        }
      })

      const newImages = await Promise.all(uploadPromises)

      const updatedImages = [...uploadedImages, ...newImages]
      setUploadedImages(updatedImages)
      onImagesChange(updatedImages)

<<<<<<< HEAD
      toast.success(`✅ ${newFiles.length} gambar berhasil diupload dan dikompresi!`)
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('❌ Gagal upload gambar')
=======
      toast.success(`${newFiles.length} gambar berhasil diupload`)
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('Gagal upload gambar')
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
    } finally {
      setIsUploading(false)
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleRemoveImage = async (imageId: string) => {
    // If it's an initial image, we might need to handle deletion differently
    // For now, just remove from the list
    const updatedImages = uploadedImages.filter(img => img.id !== imageId)
    setUploadedImages(updatedImages)
    onImagesChange(updatedImages)

    // If it's an initial image and has a real file URL, we could delete it from storage
    // But for now, we'll just remove it from the UI
  }

  const handleClickUpload = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <div
        onClick={handleClickUpload}
        className="border-2 border-dashed border-gray-300 rounded-lg p-8 cursor-pointer hover:border-gray-400 transition-colors"
      >
        <div className="text-center">
          <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Upload Gambar Undangan
          </h3>
          <p className="text-gray-600 mb-4">
            Klik untuk memilih gambar atau drag & drop
          </p>
          <p className="text-xs text-gray-500">
            PNG, JPG, WebP, GIF • Maksimal {maxSizeMB}MB per gambar
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Loading State */}
      {isUploading && (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="text-sm text-gray-600 mt-2">Mengupload gambar...</p>
        </div>
      )}

      {/* Image Grid */}
      {uploadedImages.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {uploadedImages.map((image) => (
            <Card key={image.id} className="relative group">
              <CardContent className="p-2">
                <div className="aspect-square relative rounded-lg overflow-hidden bg-gray-100">
                  <img
                    src={image.url}
                    alt={image.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleRemoveImage(image.id)
                    }}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
                <p className="text-xs text-gray-600 mt-1 truncate" title={image.name}>
                  {image.name}
                </p>
              </CardContent>
            </Card>
          ))}

          {/* Add More Button */}
          {uploadedImages.length < maxImages && (
            <Card
              className="cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={handleClickUpload}
            >
              <CardContent className="p-2 flex items-center justify-center h-full">
                <div className="text-center">
                  <ImageIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-xs text-gray-600">Tambah Gambar</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="text-sm text-gray-600">
        {uploadedImages.length} dari {maxImages} gambar terupload
      </div>
    </div>
  )
}
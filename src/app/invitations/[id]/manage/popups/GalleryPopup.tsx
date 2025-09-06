'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Trash2, Upload, Play } from 'lucide-react'

interface GalleryItem {
  id: string
  type: 'photo' | 'video'
  url: string
  title?: string
  description?: string
}

interface GalleryData {
  photos: GalleryItem[]
  videos: GalleryItem[]
}

interface GalleryPopupProps {
  data: Record<string, unknown>
  onSave: (data: Record<string, unknown>) => void
  onClose: () => void
}

export default function GalleryPopup({ data, onSave, onClose }: GalleryPopupProps) {
  const [gallery, setGallery] = useState<GalleryData>({ photos: [], videos: [] })
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (data) {
      // Data langsung dikirim sebagai gallery object, bukan nested di dalam data.gallery
      const typedData = data as { photos?: GalleryItem[]; videos?: GalleryItem[] }
      const galleryData = {
        photos: (Array.isArray(typedData.photos) ? typedData.photos : []),
        videos: (Array.isArray(typedData.videos) ? typedData.videos : [])
      }
      setGallery(galleryData)
    }
  }, [data])

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    setUploading(true)
    try {
      const newPhotos: GalleryItem[] = []

      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
          alert(`File ${file.name} terlalu besar. Maksimal 10MB.`)
          continue
        }

        // Create FormData for upload
        const formData = new FormData()
        formData.append('file', file)
        formData.append('folder', 'gallery')

        const response = await fetch('/api/files/gallery', {
          method: 'POST',
          body: formData
        })

        if (response.ok) {
          const uploadedFile = await response.json()
          newPhotos.push({
            id: uploadedFile.id,
            type: 'photo',
            url: uploadedFile.url,
            title: file.name
          })
        } else {
          const errorData = await response.json()
          alert(`Gagal upload ${file.name}: ${errorData.error}`)
        }
      }

      setGallery(prev => ({
        ...prev,
        photos: [...prev.photos, ...newPhotos]
      }))
    } catch (error) {
      console.error('Upload error:', error)
      alert('Gagal mengupload foto')
    } finally {
      setUploading(false)
    }
  }

  const addVideo = () => {
    setGallery(prev => ({
      ...prev,
      videos: [...prev.videos, {
        id: Date.now().toString(),
        type: 'video',
        url: '',
        title: ''
      }]
    }))
  }

  const updateVideo = (index: number, field: keyof GalleryItem, value: string) => {
    setGallery(prev => ({
      ...prev,
      videos: prev.videos.map((video, i) =>
        i === index ? { ...video, [field]: value } : video
      )
    }))
  }

  const removePhoto = async (index: number) => {
    const photo = gallery.photos[index]
    try {
      const response = await fetch('/api/files/gallery/delete', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          filename: photo.id
        })
      })

      if (response.ok) {
        setGallery(prev => ({
          ...prev,
          photos: prev.photos.filter((_, i) => i !== index)
        }))
      } else {
        const errorData = await response.json()
        alert(`Gagal menghapus foto: ${errorData.error}`)
      }
    } catch (error) {
      console.error('Delete error:', error)
      alert('Gagal menghapus foto')
    }
  }

  const removeVideo = (index: number) => {
    setGallery(prev => ({
      ...prev,
      videos: prev.videos.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Filter out videos without URLs
    const filteredVideos = gallery.videos.filter(video => video.url.trim())
    onSave({
      gallery: {
        photos: gallery.photos,
        videos: filteredVideos
      }
    })
    onClose()
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gallery</DialogTitle>
          <p className="text-sm text-gray-600">
            Kelola foto dan video untuk undangan (maksimal 100 foto)
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Photo Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload Foto
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    disabled={uploading || gallery.photos.length >= 100}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Pilih multiple foto (maksimal 100, ukuran maksimal 10MB per foto)
                  </p>
                </div>

                {uploading && (
                  <p className="text-blue-600">Mengupload foto...</p>
                )}

                {/* Photo Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {gallery.photos.map((photo, index) => (
                    <div key={photo.id} className="relative group">
                      <img
                        src={photo.url}
                        alt={photo.title || 'Gallery photo'}
                        className="w-full h-24 object-cover rounded"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Video Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Play className="h-5 w-5" />
                  Video
                </CardTitle>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addVideo}
                  disabled={gallery.videos.length >= 10}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Tambah Video
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {gallery.videos.map((video, index) => (
                  <div key={video.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium">Video {index + 1}</h4>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeVideo(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor={`video-url-${index}`}>URL Video</Label>
                        <Input
                          id={`video-url-${index}`}
                          value={video.url}
                          onChange={(e) => updateVideo(index, 'url', e.target.value)}
                          placeholder="https://youtube.com/watch?v=..."
                        />
                      </div>
                      <div>
                        <Label htmlFor={`video-title-${index}`}>Judul Video</Label>
                        <Input
                          id={`video-title-${index}`}
                          value={video.title || ''}
                          onChange={(e) => updateVideo(index, 'title', e.target.value)}
                          placeholder="Judul video"
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <Label htmlFor={`video-desc-${index}`}>Deskripsi (Opsional)</Label>
                      <Textarea
                        id={`video-desc-${index}`}
                        value={video.description || ''}
                        onChange={(e) => updateVideo(index, 'description', e.target.value)}
                        placeholder="Deskripsi video"
                        rows={2}
                      />
                    </div>
                  </div>
                ))}

                {gallery.videos.length === 0 && (
                  <p className="text-gray-500 text-center py-8">
                    Belum ada video ditambahkan
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit">
              Simpan Gallery
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
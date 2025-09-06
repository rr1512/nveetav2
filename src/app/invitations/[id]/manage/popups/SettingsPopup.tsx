'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Upload, X, Image as ImageIcon, Globe, FileText, Type } from 'lucide-react'
import { toast } from 'sonner'
<<<<<<< HEAD
import { compressImageForOG, validateImage } from '@/lib/imageCompression'
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257

interface SettingsData {
  og_image?: string
  title?: string
  description?: string
}

interface SettingsPopupProps {
  isOpen: boolean
  onClose: () => void
  invitationId: string
  currentSettings: Record<string, unknown>
  onSave: (settings: Record<string, unknown>) => void
}

export default function SettingsPopup({
  isOpen,
  onClose,
  invitationId,
  currentSettings,
  onSave
}: SettingsPopupProps) {
  const [formData, setFormData] = useState<SettingsData>({
    og_image: '',
    title: '',
    description: ''
  })
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Load settings data when popup opens
  useEffect(() => {
    if (isOpen) {
      loadSettings()
    }
  }, [isOpen, invitationId]) // eslint-disable-line react-hooks/exhaustive-deps

  const loadSettings = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/invitations/${invitationId}/settings`)
      if (response.ok) {
        const data = await response.json()
        const settings = (data.settings as Record<string, unknown>) || {}
        setFormData({
          og_image: (settings.og_image as string) || '',
          title: (settings.title as string) || '',
          description: (settings.description as string) || ''
        })
      } else {
        // Fallback to currentSettings if API fails
        setFormData({
          og_image: (currentSettings?.og_image as string) || '',
          title: (currentSettings?.title as string) || '',
          description: (currentSettings?.description as string) || ''
        })
      }
    } catch (error) {
      console.error('Failed to load settings:', error)
      // Fallback to currentSettings
      const typedSettings = currentSettings as { og_image?: string; title?: string; description?: string } || {}
      setFormData({
        og_image: typedSettings.og_image || '',
        title: typedSettings.title || '',
        description: typedSettings.description || ''
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleImageUpload = async (file: File) => {
    if (!file) return

<<<<<<< HEAD
    // Validate using our new validation function
    const validation = validateImage(file, 5) // Max 5MB for OG images
    if (!validation.valid) {
      toast.error(validation.error)
=======
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 5MB')
      return
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar')
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
      return
    }

    setIsUploading(true)

    try {
<<<<<<< HEAD
      // Compress image specifically for OG (social media)
      toast.info('🔧 Mengoptimalkan gambar untuk media sosial...')

      const compressionResult = await compressImageForOG(file)

      // Show compression result
      if (compressionResult.compressionRatio > 5) {
        toast.success(`📦 Optimasi selesai! Ukuran berkurang ${compressionResult.compressionRatio.toFixed(1)}%`)
      }

      // Upload compressed image
      const formDataUpload = new FormData()
      formDataUpload.append('file', compressionResult.compressedFile)
=======
      const formDataUpload = new FormData()
      formDataUpload.append('file', file)
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257

      const response = await fetch('/api/files', {
        method: 'POST',
        body: formDataUpload,
      })

      if (!response.ok) {
        throw new Error('Upload failed')
      }

      const data = await response.json()
      setFormData(prev => ({ ...prev, og_image: data.file.r2_url }))

<<<<<<< HEAD
      toast.success('✅ Gambar OG berhasil diupload dan dioptimalkan!')
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('❌ Gagal upload gambar')
=======
      toast.success('Gambar berhasil diupload!')
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('Gagal upload gambar')
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
    } finally {
      setIsUploading(false)
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleImageUpload(file)
    }
  }

  const handleRemoveImage = () => {
    setFormData(prev => ({ ...prev, og_image: '' }))
  }

  const handleReset = async () => {
    if (!confirm('Apakah Anda yakin ingin mereset semua pengaturan? Tindakan ini tidak dapat dibatalkan.')) {
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch(`/api/invitations/${invitationId}/settings`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to reset settings')
      }

      // Reset form data
      setFormData({
        og_image: '',
        title: '',
        description: ''
      })

      toast.success('Pengaturan berhasil direset!')
    } catch (error) {
      console.error('Reset error:', error)
      toast.error('Gagal mereset pengaturan')
    } finally {
      setIsSaving(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      const response = await fetch(`/api/invitations/${invitationId}/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error('Failed to save settings')
      }

      const result = await response.json()
      onSave(result.settings)

      toast.success('Pengaturan berhasil disimpan!')
      onClose()
    } catch (error) {
      console.error('Save error:', error)
      toast.error('Gagal menyimpan pengaturan')
    } finally {
      setIsSaving(false)
    }
  }

  const handleInputChange = (field: keyof SettingsData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Pengaturan Undangan
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Loading Overlay */}
          {isLoading && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                <p className="text-sm text-gray-600">Memuat pengaturan...</p>
              </div>
            </div>
          )}
          {/* OG Image Section */}
          <Card>
            <CardContent className="pt-4">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-blue-600" />
                  <Label className="text-sm font-medium">OG Image</Label>
                </div>

                <p className="text-xs text-gray-600">
                  Gambar yang akan muncul saat undangan di-share di WhatsApp, Facebook, atau media sosial lainnya.
                </p>

                {formData.og_image ? (
                  <div className="space-y-3">
                    {/* Image Preview */}
                    <div className="relative group max-w-xs mx-auto">
                      <div className="aspect-[1200/630] w-full rounded-lg overflow-hidden bg-gray-100">
                        <img
                          src={formData.og_image}
                          alt="OG Image Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-red-600"
                        title="Hapus gambar"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Change Image Button */}
                    <div className="text-center">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => document.getElementById('og-image-input')?.click()}
                        disabled={isUploading}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {isUploading ? 'Mengupload...' : 'Ganti Gambar'}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => document.getElementById('og-image-input')?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 cursor-pointer hover:border-blue-400 transition-colors bg-blue-50"
                  >
                    <div className="text-center">
                      <ImageIcon className="mx-auto h-12 w-12 text-blue-400 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Upload OG Image
                      </h3>
                      <p className="text-gray-600 mb-4">
                        Klik untuk memilih gambar atau drag & drop
                      </p>
                      <p className="text-xs text-gray-500">
                        PNG, JPG, WebP • Rasio 1.91:1 (1200x630) • Maksimal 5MB
                      </p>
                    </div>
                  </div>
                )}

                {/* Hidden File Input */}
                <input
                  id="og-image-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileInputChange}
                  className="hidden"
                  disabled={isUploading}
                />
              </div>
            </CardContent>
          </Card>

          {/* Title Section */}
          <Card>
            <CardContent className="pt-4">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Type className="h-4 w-4 text-green-600" />
                  <Label htmlFor="title" className="text-sm font-medium">Judul Undangan</Label>
                </div>

                <p className="text-xs text-gray-600">
                  Judul yang akan muncul di browser tab dan saat di-share.
                </p>

                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Contoh: Undangan Pernikahan Ahmad & Siti"
                  maxLength={100}
                  disabled={isLoading}
                />

                <p className="text-xs text-gray-500">
                  {formData.title?.length || 0}/100 karakter
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Description Section */}
          <Card>
            <CardContent className="pt-4">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-purple-600" />
                  <Label htmlFor="description" className="text-sm font-medium">Deskripsi Undangan</Label>
                </div>

                <p className="text-xs text-gray-600">
                  Deskripsi singkat yang akan muncul saat undangan di-share di media sosial.
                </p>

                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Contoh: Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami..."
                  rows={4}
                  maxLength={300}
                  disabled={isLoading}
                />

                <p className="text-xs text-gray-500">
                  {formData.description?.length || 0}/300 karakter
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              disabled={isSaving || isUploading || isLoading}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              Reset Semua
            </Button>

            <div className="flex space-x-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={isSaving || isLoading}>
                Batal
              </Button>
              <Button type="submit" disabled={isSaving || isUploading || isLoading}>
                {isSaving ? 'Menyimpan...' : isLoading ? 'Memuat...' : 'Simpan'}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
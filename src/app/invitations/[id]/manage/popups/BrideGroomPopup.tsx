'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

import { X, Upload, User } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

interface BrideGroomPopupProps {
  data: Record<string, unknown>
  onSave: (data: Record<string, unknown>) => void
  onClose: () => void
}

export default function BrideGroomPopup({ data, onSave, onClose }: BrideGroomPopupProps) {
  const [formData, setFormData] = useState({
    // Bride (Wanita)
    bride_nickname: '',
    bride_full_name: '',
    bride_parents: '',
    bride_instagram: '',
    bride_facebook: '',
    bride_tiktok: '',

    // Groom (Pria)
    groom_nickname: '',
    groom_full_name: '',
    groom_parents: '',
    groom_instagram: '',
    groom_facebook: '',
    groom_tiktok: ''
  })

  const [bridePhoto, setBridePhoto] = useState<string>('')
  const [groomPhoto, setGroomPhoto] = useState<string>('')

  useEffect(() => {
    if (data) {
      const dataObj = data as Record<string, unknown>
      setFormData({
        // Bride (Wanita)
        bride_nickname: (dataObj.bride_nickname as string) || '',
        bride_full_name: (dataObj.bride_full_name as string) || '',
        bride_parents: (dataObj.bride_parents as string) || '',
        bride_instagram: (dataObj.bride_instagram as string) || '',
        bride_facebook: (dataObj.bride_facebook as string) || '',
        bride_tiktok: (dataObj.bride_tiktok as string) || '',

        // Groom (Pria)
        groom_nickname: (dataObj.groom_nickname as string) || '',
        groom_full_name: (dataObj.groom_full_name as string) || '',
        groom_parents: (dataObj.groom_parents as string) || '',
        groom_instagram: (dataObj.groom_instagram as string) || '',
        groom_facebook: (dataObj.groom_facebook as string) || '',
        groom_tiktok: (dataObj.groom_tiktok as string) || ''
      })

      // Initialize photos
      setBridePhoto((dataObj.bride_photo as string) || '')
      setGroomPhoto((dataObj.groom_photo as string) || '')
    }
  }, [data])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const dataToSave = {
      ...formData,
      bride_photo: bridePhoto,
      groom_photo: groomPhoto
    }
    onSave(dataToSave)
    onClose()
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detail Mempelai</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Bride Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-pink-600">Pengantin Wanita</h3>

            <div>
              <Label htmlFor="bride_nickname">Nama Panggilan</Label>
              <Input
                id="bride_nickname"
                value={formData.bride_nickname}
                onChange={(e) => setFormData({...formData, bride_nickname: e.target.value})}
                placeholder="Nama panggilan pengantin wanita"
                required
              />
            </div>

            <div>
              <Label htmlFor="bride_full_name">Nama Lengkap</Label>
              <Input
                id="bride_full_name"
                value={formData.bride_full_name}
                onChange={(e) => setFormData({...formData, bride_full_name: e.target.value})}
                placeholder="Nama lengkap pengantin wanita"
                required
              />
            </div>

            <div>
              <Label htmlFor="bride_parents">Nama Orangtua</Label>
              <Textarea
                id="bride_parents"
                value={formData.bride_parents}
                onChange={(e) => setFormData({...formData, bride_parents: e.target.value})}
                placeholder="Nama ayah dan ibu pengantin wanita"
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label>Social Media</Label>
              <div className="grid grid-cols-1 gap-2">
                <Input
                  placeholder="Instagram (@username)"
                  value={formData.bride_instagram}
                  onChange={(e) => setFormData({...formData, bride_instagram: e.target.value})}
                />
                <Input
                  placeholder="Facebook (nama/facebook)"
                  value={formData.bride_facebook}
                  onChange={(e) => setFormData({...formData, bride_facebook: e.target.value})}
                />
                <Input
                  placeholder="TikTok (@username)"
                  value={formData.bride_tiktok}
                  onChange={(e) => setFormData({...formData, bride_tiktok: e.target.value})}
                />
              </div>
            </div>

            {/* Bride Photo */}
            <div className="space-y-2">
              <Label>Foto Pengantin Wanita</Label>
              <Card>
                <CardContent className="pt-4">
                  {bridePhoto ? (
                    <div className="space-y-3">
                      {/* Photo Preview */}
                      <div className="relative group">
                        <div className="aspect-square w-full max-w-xs mx-auto rounded-lg overflow-hidden bg-gray-100">
                          <img
                            src={bridePhoto}
                            alt="Foto Pengantin Wanita"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => setBridePhoto('')}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                          title="Hapus foto"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Change Photo Button */}
                      <div className="text-center">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => document.getElementById('bride-photo-input')?.click()}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Ganti Foto
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => document.getElementById('bride-photo-input')?.click()}
                      className="border-2 border-dashed border-gray-300 rounded-lg p-8 cursor-pointer hover:border-pink-400 transition-colors bg-pink-50"
                    >
                      <div className="text-center">
                        <User className="mx-auto h-12 w-12 text-pink-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          Upload Foto Pengantin Wanita
                        </h3>
                        <p className="text-gray-600 mb-4">
                          Klik untuk memilih foto atau drag & drop
                        </p>
                        <p className="text-xs text-gray-500">
                          PNG, JPG, WebP, GIF • Maksimal 5MB
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Hidden File Input */}
                  <input
                    id="bride-photo-input"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        // Validate file size
                        if (file.size > 5 * 1024 * 1024) {
                          alert('Ukuran file maksimal 5MB')
                          return
                        }

                        // Create FormData and upload
                        const formData = new FormData()
                        formData.append('file', file)

                        fetch('/api/files', {
                          method: 'POST',
                          body: formData,
                        })
                        .then(response => response.json())
                        .then(data => {
                          setBridePhoto(data.file.r2_url)
                        })
                        .catch(error => {
                          console.error('Upload error:', error)
                          alert('Gagal upload foto')
                        })
                      }
                    }}
                    className="hidden"
                  />
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Groom Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-blue-600">Pengantin Pria</h3>

            <div>
              <Label htmlFor="groom_nickname">Nama Panggilan</Label>
              <Input
                id="groom_nickname"
                value={formData.groom_nickname}
                onChange={(e) => setFormData({...formData, groom_nickname: e.target.value})}
                placeholder="Nama panggilan pengantin pria"
                required
              />
            </div>

            <div>
              <Label htmlFor="groom_full_name">Nama Lengkap</Label>
              <Input
                id="groom_full_name"
                value={formData.groom_full_name}
                onChange={(e) => setFormData({...formData, groom_full_name: e.target.value})}
                placeholder="Nama lengkap pengantin pria"
                required
              />
            </div>

            <div>
              <Label htmlFor="groom_parents">Nama Orangtua</Label>
              <Textarea
                id="groom_parents"
                value={formData.groom_parents}
                onChange={(e) => setFormData({...formData, groom_parents: e.target.value})}
                placeholder="Nama ayah dan ibu pengantin pria"
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label>Social Media</Label>
              <div className="grid grid-cols-1 gap-2">
                <Input
                  placeholder="Instagram (@username)"
                  value={formData.groom_instagram}
                  onChange={(e) => setFormData({...formData, groom_instagram: e.target.value})}
                />
                <Input
                  placeholder="Facebook (nama/facebook)"
                  value={formData.groom_facebook}
                  onChange={(e) => setFormData({...formData, groom_facebook: e.target.value})}
                />
                <Input
                  placeholder="TikTok (@username)"
                  value={formData.groom_tiktok}
                  onChange={(e) => setFormData({...formData, groom_tiktok: e.target.value})}
                />
              </div>
            </div>

            {/* Groom Photo */}
            <div className="space-y-2">
              <Label>Foto Pengantin Pria</Label>
              <Card>
                <CardContent className="pt-4">
                  {groomPhoto ? (
                    <div className="space-y-3">
                      {/* Photo Preview */}
                      <div className="relative group">
                        <div className="aspect-square w-full max-w-xs mx-auto rounded-lg overflow-hidden bg-gray-100">
                          <img
                            src={groomPhoto}
                            alt="Foto Pengantin Pria"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => setGroomPhoto('')}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                          title="Hapus foto"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Change Photo Button */}
                      <div className="text-center">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => document.getElementById('groom-photo-input')?.click()}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Ganti Foto
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => document.getElementById('groom-photo-input')?.click()}
                      className="border-2 border-dashed border-gray-300 rounded-lg p-8 cursor-pointer hover:border-blue-400 transition-colors bg-blue-50"
                    >
                      <div className="text-center">
                        <User className="mx-auto h-12 w-12 text-blue-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          Upload Foto Pengantin Pria
                        </h3>
                        <p className="text-gray-600 mb-4">
                          Klik untuk memilih foto atau drag & drop
                        </p>
                        <p className="text-xs text-gray-500">
                          PNG, JPG, WebP, GIF • Maksimal 5MB
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Hidden File Input */}
                  <input
                    id="groom-photo-input"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        // Validate file size
                        if (file.size > 5 * 1024 * 1024) {
                          alert('Ukuran file maksimal 5MB')
                          return
                        }

                        // Create FormData and upload
                        const formData = new FormData()
                        formData.append('file', file)

                        fetch('/api/files', {
                          method: 'POST',
                          body: formData,
                        })
                        .then(response => response.json())
                        .then(data => {
                          setGroomPhoto(data.file.r2_url)
                        })
                        .catch(error => {
                          console.error('Upload error:', error)
                          alert('Gagal upload foto')
                        })
                      }
                    }}
                    className="hidden"
                  />
                </CardContent>
              </Card>
            </div>
          </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit">
              Simpan
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
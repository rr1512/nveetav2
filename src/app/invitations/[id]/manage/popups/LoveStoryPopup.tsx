'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Trash2, Heart, Calendar, Type, FileText, Upload, X, Image as ImageIcon } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'

interface LoveStoryItem {
  id: string
  date?: string
  title?: string
  story: string
}

interface LoveStoryData {
  mode: 'paragraph' | 'timeline'
  content: string | LoveStoryItem[]
  image?: string // Love story background/cover image
}

interface LoveStoryPopupProps {
  data: Record<string, unknown>
  onSave: (data: Record<string, unknown>) => void
  onClose: () => void
}

export default function LoveStoryPopup({ data, onSave, onClose }: LoveStoryPopupProps) {
  const [loveStory, setLoveStory] = useState<LoveStoryData>({
    mode: 'paragraph',
    content: '',
    image: ''
  })
  const [isUploading, setIsUploading] = useState(false)

  // Initialize and update data when available
  useEffect(() => {
    if (data && Object.keys(data).length > 0) {
      const typedData = data as {
        mode?: string;
        content?: string | LoveStoryItem[];
        image?: string;
      };
      setLoveStory({
        mode: (typedData.mode as 'paragraph' | 'timeline') || 'paragraph',
        content: typedData.content || (typedData.mode === 'timeline' ? [] : ''),
        image: typedData.image || ''
      })
    } else {
      // Reset to default if no data
      setLoveStory({
        mode: 'paragraph',
        content: '',
        image: ''
      })
    }
  }, [data])

  const handleModeChange = (mode: string) => {
    const newMode = mode as 'paragraph' | 'timeline'
    setLoveStory(prev => ({
      ...prev,
      mode: newMode,
      content: newMode === 'paragraph' ? (typeof prev.content === 'string' ? prev.content : '') : (Array.isArray(prev.content) ? prev.content : [])
    }))
  }

  const handleParagraphChange = (content: string) => {
    setLoveStory(prev => ({
      ...prev,
      content
    }))
  }

  const addTimelineItem = () => {
    if (loveStory.mode === 'timeline' && Array.isArray(loveStory.content) && loveStory.content.length < 10) {
      setLoveStory(prev => ({
        ...prev,
        content: [
          ...prev.content as LoveStoryItem[],
          {
            id: Date.now().toString(),
            date: '',
            title: '',
            story: ''
          }
        ]
      }))
    }
  }

  const updateTimelineItem = (index: number, field: keyof LoveStoryItem, value: string) => {
    if (loveStory.mode === 'timeline' && Array.isArray(loveStory.content)) {
      setLoveStory(prev => ({
        ...prev,
        content: (prev.content as LoveStoryItem[]).map((item: LoveStoryItem, i: number) =>
          i === index ? { ...item, [field]: value } : item
        )
      }))
    }
  }

  const removeTimelineItem = (index: number) => {
    if (loveStory.mode === 'timeline' && Array.isArray(loveStory.content)) {
      setLoveStory(prev => ({
        ...prev,
        content: (prev.content as LoveStoryItem[]).filter((_: LoveStoryItem, i: number) => i !== index)
      }))
    }
  }

  const handleImageUpload = async (file: File) => {
    if (!file) return

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 5MB')
      return
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar')
      return
    }

    setIsUploading(true)

    try {
      const formDataUpload = new FormData()
      formDataUpload.append('file', file)

      const response = await fetch('/api/files', {
        method: 'POST',
        body: formDataUpload,
      })

      if (!response.ok) {
        throw new Error('Upload failed')
      }

      const data = await response.json()
      setLoveStory(prev => ({ ...prev, image: data.file.r2_url }))

      toast.success('Gambar berhasil diupload!')
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('Gagal upload gambar')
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
    setLoveStory(prev => ({ ...prev, image: '' }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validate data before saving
    if (loveStory.mode === 'paragraph') {
      if (!loveStory.content || (typeof loveStory.content === 'string' && loveStory.content.trim() === '')) {
        alert('Cerita cinta tidak boleh kosong')
        return
      }
    } else if (loveStory.mode === 'timeline') {
      if (!Array.isArray(loveStory.content) || loveStory.content.length === 0) {
        alert('Minimal harus ada 1 cerita cinta')
        return
      }

      // Validate each timeline item
      const timelineItems = loveStory.content as LoveStoryItem[]
      for (const item of timelineItems) {
        if (!item.story || item.story.trim() === '') {
          alert('Cerita tidak boleh kosong')
          return
        }
      }
    }

    const saveData = {
      love_story: loveStory
    }

    onSave(saveData)
    onClose()
  }

  const renderParagraphMode = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Cerita Cinta - Mode Paragraf
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <Label htmlFor="love-story-content">Cerita Cinta</Label>
            <Textarea
              id="love-story-content"
              value={typeof loveStory.content === 'string' ? loveStory.content : ''}
              onChange={(e) => handleParagraphChange(e.target.value)}
              placeholder="Tuliskan cerita cinta Anda di sini..."
              rows={8}
              className="mt-2"
            />
            <p className="text-sm text-gray-500 mt-1">
              Ceritakan kisah cinta Anda dalam paragraf
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  const renderTimelineMode = () => (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Cerita Cinta - Mode Timeline
          </CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addTimelineItem}
                              disabled={loveStory.mode === 'timeline' && Array.isArray(loveStory.content) && loveStory.content.length >= 10}
          >
            <Plus className="h-4 w-4 mr-2" />
            Tambah Cerita
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {loveStory.mode === 'timeline' && Array.isArray(loveStory.content) && (loveStory.content as LoveStoryItem[]).map((item: LoveStoryItem, index: number) => (
            <div key={item.id} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium">Cerita {index + 1}</h4>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeTimelineItem(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <Label htmlFor={`date-${index}`}>Tanggal (Opsional)</Label>
                  <Input
                    id={`date-${index}`}
                    type="text"
                    placeholder="Contoh: 15 Agustus 2024"
                    value={item.date || ''}
                    onChange={(e) => updateTimelineItem(index, 'date', e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor={`title-${index}`}>Judul (Opsional)</Label>
                  <Input
                    id={`title-${index}`}
                    value={item.title || ''}
                    onChange={(e) => updateTimelineItem(index, 'title', e.target.value)}
                    placeholder="Judul cerita"
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor={`story-${index}`}>Cerita</Label>
                <Textarea
                  id={`story-${index}`}
                  value={item.story}
                  onChange={(e) => updateTimelineItem(index, 'story', e.target.value)}
                  placeholder="Tuliskan cerita Anda..."
                  rows={4}
                  className="mt-1"
                />
              </div>
            </div>
          ))}

          {loveStory.mode === 'timeline' && Array.isArray(loveStory.content) && loveStory.content.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Heart className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Belum ada cerita cinta</p>
              <Button
                type="button"
                variant="outline"
                onClick={addTimelineItem}
                className="mt-4"
              >
                <Plus className="h-4 w-4 mr-2" />
                Tambah Cerita Pertama
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Cerita Cinta</DialogTitle>
          <p className="text-sm text-gray-600">
            Bagikan kisah cinta Anda dengan dua mode berbeda
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Love Story Image */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5" />
                Gambar Cerita Cinta
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-xs text-gray-600">
                  Gambar yang akan ditampilkan sebagai background atau header untuk section cerita cinta.
                </p>

                {loveStory.image ? (
                  <div className="space-y-3">
                    {/* Image Preview */}
                    <div className="relative group max-w-sm mx-auto">
                      <div className="aspect-[16/9] w-full rounded-lg overflow-hidden bg-gray-100">
                        <img
                          src={loveStory.image}
                          alt="Love Story Image"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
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
                        onClick={() => document.getElementById('love-story-image-input')?.click()}
                        disabled={isUploading}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {isUploading ? 'Mengupload...' : 'Ganti Gambar'}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => document.getElementById('love-story-image-input')?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 cursor-pointer hover:border-pink-400 transition-colors bg-pink-50"
                  >
                    <div className="text-center">
                      <ImageIcon className="mx-auto h-12 w-12 text-pink-400 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Upload Gambar Cerita Cinta
                      </h3>
                      <p className="text-gray-600 mb-4">
                        Klik untuk memilih gambar atau drag & drop
                      </p>
                      <p className="text-xs text-gray-500">
                        PNG, JPG, WebP • Rasio 16:9 direkomendasikan • Maksimal 5MB
                      </p>
                    </div>
                  </div>
                )}

                {/* Hidden File Input */}
                <input
                  id="love-story-image-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileInputChange}
                  className="hidden"
                  disabled={isUploading}
                />
              </div>
            </CardContent>
          </Card>

          {/* Mode Selector */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5" />
                Pilih Mode Cerita Cinta
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="mode-select">Mode</Label>
                  <Select value={loveStory.mode} onValueChange={handleModeChange}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Pilih mode cerita" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="paragraph">
                        <div className="flex items-center gap-2">
                          <Type className="h-4 w-4" />
                          Mode Paragraf
                        </div>
                      </SelectItem>
                      <SelectItem value="timeline">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          Mode Timeline
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <p className="text-sm text-gray-600">
                  {loveStory.mode === 'paragraph'
                    ? 'Mode paragraf: Tulis cerita cinta dalam satu paragraf panjang'
                    : 'Mode timeline: Buat cerita bertahap dengan tanggal dan judul'
                  }
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Content Form */}
          <form onSubmit={handleSubmit}>
            {loveStory.mode === 'paragraph' ? renderParagraphMode() : (
              loveStory.mode === 'timeline' ? renderTimelineMode() : null
            )}
            <div className="flex justify-end gap-4 mt-6">
              <Button type="button" variant="outline" onClick={onClose}>
                Batal
              </Button>
              <Button type="submit">
                Simpan Cerita Cinta
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
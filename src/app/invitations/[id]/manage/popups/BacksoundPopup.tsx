'use client'

import { useState, useEffect, useRef } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Play, Pause, Volume2, Music, Upload, Link, Plus } from 'lucide-react'

interface Backsound {
  id: string
  title: string
  url: string
  file_type: string
  duration?: number
}

// No need for complex data structure, just use string URL

interface BacksoundPopupProps {
  data: string | Record<string, unknown>
  onSave: (data: string | Record<string, unknown>) => void
  onClose: () => void
}

export default function BacksoundPopup({ data, onSave, onClose }: BacksoundPopupProps) {
  const [backsoundUrl, setBacksoundUrl] = useState<string>('')
  const [backsounds, setBacksounds] = useState<Backsound[]>([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentPreview, setCurrentPreview] = useState<string | null>(null)
  const [mode, setMode] = useState<'select' | 'upload' | 'link'>('select')
  const [uploading, setUploading] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)

  // Load backsounds data
  useEffect(() => {
    const loadBacksounds = async () => {
      try {
        const response = await fetch('/api/backsounds')
        if (response.ok) {
          const backsoundsData = await response.json()
          setBacksounds(backsoundsData)
        }
      } catch (error) {
        console.error('Failed to load backsounds:', error)
      }
    }
    loadBacksounds()
  }, [])

  // Initialize with data if available
  useEffect(() => {
    if (data && typeof data === 'string') {
      setBacksoundUrl(data)
    } else if (data && typeof data === 'object') {
      // Handle legacy object format
      const dataObj = data as Record<string, unknown>
      const selectedBacksound = dataObj.selectedBacksound as Record<string, unknown> | undefined
      const customUrl = dataObj.customUrl as string | undefined

      if (selectedBacksound?.url) {
        setBacksoundUrl(selectedBacksound.url as string)
      } else if (customUrl) {
        setBacksoundUrl(customUrl)
      }
    }
  }, [data])

  const selectBacksound = (backsoundId: string) => {
    const selected = backsounds.find(b => b.id === backsoundId)
    if (selected) {
      setBacksoundUrl(selected.url)
    }
  }

  const handleCustomUrlChange = (url: string) => {
    setBacksoundUrl(url)
  }

  const handleFileUpload = async (file: File) => {
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('audio/')) {
      alert('Please select an audio file')
      return
    }

    // Validate file size (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      alert('File size too large. Maximum size is 50MB')
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', 'backsounds')

      const response = await fetch('/api/files/backsound', {
        method: 'POST',
        body: formData
      })

      if (response.ok) {
        const result = await response.json()
        const newBacksound: Backsound = {
          id: Date.now().toString(),
          title: file.name.replace(/\.[^/.]+$/, ''), // Remove extension
          url: result.url,
          file_type: 'upload'
        }

        setBacksoundUrl(result.url)

        alert('Audio file uploaded successfully!')
      } else {
        alert('Failed to upload audio file')
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Failed to upload audio file')
    } finally {
      setUploading(false)
    }
  }

  const addCustomBacksound = async () => {
    if (!backsoundUrl) {
      alert('Please enter a URL')
      return
    }

    // For custom URL, we can just use it directly without saving to database
    // Since it's just a URL string now
    alert('Custom backsound URL set successfully!')
  }

  const playPreview = (url: string) => {
    if (currentPreview === url && isPlaying) {
      audioRef.current?.pause()
      setIsPlaying(false)
    } else {
      if (audioRef.current) {
        audioRef.current.src = url
        audioRef.current.play()
        setCurrentPreview(url)
        setIsPlaying(true)
      }
    }
  }

  const handleSubmit = () => {
    if (!backsoundUrl) {
      alert('Please select or add a backsound')
      return
    }

    // Just send the URL string directly
    onSave(backsoundUrl)
    onClose()
  }

  const getCurrentAudioUrl = () => {
    return backsoundUrl || ''
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Music className="h-5 w-5" />
            Backsound
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Mode Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Pilih Cara Menambah Backsound</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button
                  variant={mode === 'select' ? 'default' : 'outline'}
                  onClick={() => setMode('select')}
                  className="flex-1"
                >
                  <Volume2 className="h-4 w-4 mr-2" />
                  Pilih dari Daftar
                </Button>
                <Button
                  variant={mode === 'upload' ? 'default' : 'outline'}
                  onClick={() => setMode('upload')}
                  className="flex-1"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload File
                </Button>
                <Button
                  variant={mode === 'link' ? 'default' : 'outline'}
                  onClick={() => setMode('link')}
                  className="flex-1"
                >
                  <Link className="h-4 w-4 mr-2" />
                  Link External
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Select from List */}
          {mode === 'select' && (
            <Card>
              <CardHeader>
                <CardTitle>Pilih Backsound</CardTitle>
              </CardHeader>
              <CardContent>
                <Select
                  value={backsounds.find(b => b.url === backsoundUrl)?.id || ''}
                  onValueChange={selectBacksound}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih backsound..." />
                  </SelectTrigger>
                  <SelectContent>
                    {backsounds.map((backsound) => (
                      <SelectItem key={backsound.id} value={backsound.id}>
                        <div className="flex items-center gap-2">
                          <Music className="h-4 w-4" />
                          {backsound.title}
                          {backsound.duration && (
                            <span className="text-xs text-gray-500">
                              ({Math.floor(backsound.duration / 60)}:{(backsound.duration % 60).toString().padStart(2, '0')})
                            </span>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          )}

          {/* Upload File */}
          {mode === 'upload' && (
            <Card>
              <CardHeader>
                <CardTitle>Upload File Audio</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Input
                    type="file"
                    accept="audio/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) handleFileUpload(file)
                    }}
                    disabled={uploading}
                  />
                  {uploading && (
                    <div className="text-center text-sm text-gray-500">
                      Uploading... Please wait
                    </div>
                  )}
                  <div className="text-xs text-gray-500">
                    Supported formats: MP3, WAV, OGG, M4A. Max size: 50MB
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* External Link */}
          {mode === 'link' && (
            <Card>
              <CardHeader>
                <CardTitle>Tambah Link Audio</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      type="url"
                      placeholder="https://example.com/audio.mp3"
                      value={backsoundUrl || ''}
                      onChange={(e) => handleCustomUrlChange(e.target.value)}
                    />
                    <Button onClick={addCustomBacksound} disabled={!backsoundUrl}>
                      <Plus className="h-4 w-4 mr-2" />
                      Tambah
                    </Button>
                  </div>
                  <div className="text-xs text-gray-500">
                    Masukkan URL langsung ke file audio (MP3, etc.)
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Current Selection & Preview */}
          {backsoundUrl && (
            <Card>
              <CardHeader>
                <CardTitle>Preview Backsound</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Button
                      onClick={() => playPreview(getCurrentAudioUrl())}
                      variant={isPlaying ? 'secondary' : 'default'}
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4 mr-2" />
                      ) : (
                        <Play className="h-4 w-4 mr-2" />
                      )}
                      {isPlaying ? 'Pause' : 'Play'}
                    </Button>
                    <div className="flex-1">
                      <div className="font-medium">
                        {backsounds.find(b => b.url === backsoundUrl)?.title || 'Custom Audio'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {backsounds.find(b => b.url === backsoundUrl)?.file_type || 'external'}
                      </div>
                    </div>
                  </div>

                  <audio
                    ref={audioRef}
                    onEnded={() => setIsPlaying(false)}
                    onPause={() => setIsPlaying(false)}
                    onPlay={() => setIsPlaying(true)}
                    controls
                    className="w-full"
                    style={{ display: 'none' }}
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-6 border-t">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button onClick={handleSubmit}>
            Simpan
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
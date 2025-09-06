import React, { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Trash2, Monitor, ExternalLink } from 'lucide-react'

interface Platform {
  id: number
  name: string
  logo_url?: string
  is_active: boolean
  created_at: string
}

interface StreamingPlatform {
  platformId: number
  platformName: string
  logoUrl?: string
  streamingUrl: string
}

interface LiveStreamingData {
  platforms: StreamingPlatform[]
}

interface LiveStreamingPopupProps {
  data: Record<string, unknown>
  onSave: (data: Record<string, unknown>) => void
  onClose: () => void
}

export default function LiveStreamingPopup({ data, onSave, onClose }: LiveStreamingPopupProps) {
  const [liveStreamingData, setLiveStreamingData] = useState<LiveStreamingData>({
    platforms: []
  })
  const [platforms, setPlatforms] = useState<Platform[]>([])

  // Load platforms from API
  useEffect(() => {
    const loadPlatforms = async () => {
      try {
        const response = await fetch('/api/platforms')
        if (response.ok) {
          const result = await response.json()
          setPlatforms(result.platforms || [])
        }
      } catch (error) {
        console.error('Error loading platforms:', error)
      }
    }

    loadPlatforms()
  }, [])

  // Initialize with data if available
  useEffect(() => {
    if (data && data.platforms) {
      const typedData = data as { platforms?: StreamingPlatform[] }
      setLiveStreamingData({
        platforms: (Array.isArray(typedData.platforms) ? typedData.platforms : [])
      })
    }
  }, [data])

  const addStreamingPlatform = () => {
    if (liveStreamingData.platforms.length >= 3) {
      alert('Maksimal 3 platform streaming')
      return
    }

    setLiveStreamingData(prev => ({
      ...prev,
      platforms: [...prev.platforms, {
        platformId: 0,
        platformName: '',
        logoUrl: '',
        streamingUrl: ''
      }]
    }))
  }

  const updateStreamingPlatform = (index: number, field: keyof StreamingPlatform, value: string | number) => {
    setLiveStreamingData(prev => ({
      ...prev,
      platforms: prev.platforms.map((platform, i) =>
        i === index ? { ...platform, [field]: value } : platform
      )
    }))
  }

  const removeStreamingPlatform = (index: number) => {
    setLiveStreamingData(prev => ({
      ...prev,
      platforms: prev.platforms.filter((_, i) => i !== index)
    }))
  }

  const handlePlatformSelect = (index: number, platformId: string) => {
    const selectedPlatform = platforms.find(p => p.id === parseInt(platformId))
    if (selectedPlatform) {
      updateStreamingPlatform(index, 'platformId', selectedPlatform.id)
      updateStreamingPlatform(index, 'platformName', selectedPlatform.name)
      updateStreamingPlatform(index, 'logoUrl', selectedPlatform.logo_url || '')
    }
  }

  const handleSubmit = () => {
    // Validate data
    const validPlatforms = liveStreamingData.platforms.filter(platform =>
      platform.platformId > 0 && platform.streamingUrl.trim()
    )

    if (validPlatforms.length === 0) {
      alert('Minimal tambahkan 1 platform streaming dengan URL yang valid')
      return
    }

    // Save valid platforms
    onSave({
      platforms: validPlatforms
    })
    onClose()
  }

  const getAvailablePlatforms = (currentIndex: number) => {
    const usedPlatformIds = liveStreamingData.platforms
      .map((platform, index) => index !== currentIndex ? platform.platformId : null)
      .filter(id => id && id > 0)

    return platforms.filter(platform =>
      !usedPlatformIds.includes(platform.id)
    )
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Monitor className="h-5 w-5" />
            Live Streaming
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="text-sm text-gray-600">
            Tambahkan hingga 3 platform live streaming untuk acara pernikahan Anda.
            Tamu dapat menonton langsung melalui link yang Anda berikan.
          </div>

          {/* Add Platform Button */}
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Platform Streaming</h3>
            <Button
              onClick={addStreamingPlatform}
              disabled={liveStreamingData.platforms.length >= 3}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Tambah Platform
            </Button>
          </div>

          {/* Streaming Platforms */}
          <div className="space-y-4">
            {liveStreamingData.platforms.map((platform, index) => (
              <Card key={index} className="relative">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-base">
                      Platform {index + 1}
                    </CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeStreamingPlatform(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Platform Selection */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Pilih Platform
                      </label>
                      <Select
                        value={platform.platformId?.toString() || ''}
                        onValueChange={(value) => handlePlatformSelect(index, value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih platform..." />
                        </SelectTrigger>
                        <SelectContent>
                          {getAvailablePlatforms(index).map((availablePlatform) => (
                            <SelectItem
                              key={availablePlatform.id}
                              value={availablePlatform.id.toString()}
                            >
                              <div className="flex items-center gap-2">
                                {availablePlatform.logo_url && (
                                  <img
                                    src={availablePlatform.logo_url}
                                    alt={availablePlatform.name}
                                    className="w-4 h-4"
                                  />
                                )}
                                {availablePlatform.name}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Streaming URL */}
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Link Streaming
                      </label>
                      <Input
                        type="url"
                        placeholder="https://youtube.com/live/..."
                        value={platform.streamingUrl || ''}
                        onChange={(e) => updateStreamingPlatform(index, 'streamingUrl', e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Preview */}
                  {platform.platformName && platform.streamingUrl && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-center gap-3">
                        {platform.logoUrl && (
                          <img
                            src={platform.logoUrl}
                            alt={platform.platformName}
                            className="w-6 h-6"
                          />
                        )}
                        <div>
                          <div className="font-medium">{platform.platformName}</div>
                          <div className="text-sm text-gray-500 flex items-center gap-1">
                            <ExternalLink className="h-3 w-3" />
                            {platform.streamingUrl}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {liveStreamingData.platforms.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              Belum ada platform streaming yang ditambahkan.
              Klik &quot;Tambah Platform&quot; untuk memulai.
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button onClick={handleSubmit}>
            Simpan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
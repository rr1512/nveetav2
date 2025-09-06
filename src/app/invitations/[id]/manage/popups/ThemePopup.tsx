'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Star, Activity, Check, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface Template {
  id: string
  name: string
  description: string
  category: string
  price: number
  is_active: boolean
  template_path: string
  thumbnail_url: string
  analytics: {
    views: number
    downloads: number
    usage_count: number
    last_used: string | null
    popularity_score: number
  }
  status: {
    is_featured: boolean
    is_new: boolean
    is_trending: boolean
    is_premium: boolean
    tags: string[]
  }
  other_config: Record<string, unknown>
  created_at: string
}

interface ThemePopupProps {
  isOpen: boolean
  onClose: () => void
  currentTemplate: string
  onTemplateChange: (templatePath: string) => void
}

export default function ThemePopup({ 
  isOpen, 
  onClose, 
  currentTemplate, 
  onTemplateChange 
}: ThemePopupProps) {
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [selectedTemplate, setSelectedTemplate] = useState(currentTemplate)

  // Get unique categories
  const categories = ['all', ...new Set(templates.map(t => t.category))]

  // Filter templates
  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(search.toLowerCase()) ||
                         template.description.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === 'all' || template.category === category
    return matchesSearch && matchesCategory && template.is_active
  })

  // Fetch templates
  const fetchTemplates = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/templates')
      if (response.ok) {
        const data = await response.json()
        setTemplates(data.templates || [])
      } else {
        toast.error('Failed to load templates')
      }
    } catch (error) {
      console.error('Error fetching templates:', error)
      toast.error('Failed to load templates')
    } finally {
      setLoading(false)
    }
  }

  // Handle template selection
  const handleSelectTemplate = async () => {
    if (!selectedTemplate || selectedTemplate === currentTemplate) {
      onClose()
      return
    }

    setSaving(true)
    try {
      await onTemplateChange(selectedTemplate)
      toast.success('Template berhasil diubah!')
      onClose()
    } catch (error) {
      console.error('Error changing template:', error)
      toast.error('Gagal mengubah template')
    } finally {
      setSaving(false)
    }
  }

  // Load templates when popup opens
  useEffect(() => {
    if (isOpen) {
      fetchTemplates()
      setSelectedTemplate(currentTemplate)
    }
  }, [isOpen, currentTemplate])

  // Get template name from path
  const getTemplateName = (path: string) => {
    return path.replace('src/templates/', '').replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Activity className="h-5 w-5" />
            <span>Pilih Template</span>
          </DialogTitle>
          <DialogDescription>
            Pilih template untuk mengubah tampilan undangan Anda
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          {/* Filters */}
          <div className="flex items-center space-x-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Cari template..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Semua Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Kategori</SelectItem>
                {categories.filter(cat => cat !== 'all').map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Templates Grid */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <span className="ml-2 text-gray-600">Memuat template...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTemplates.map((template) => {
                  const isSelected = selectedTemplate === template.template_path
                  const isCurrent = currentTemplate === template.template_path
                  
                  return (
                    <Card 
                      key={template.id} 
                      className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                        isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                      } ${isCurrent ? 'border-green-500' : ''}`}
                      onClick={() => setSelectedTemplate(template.template_path)}
                    >
                      <CardContent className="p-4">
                        {/* Template Preview */}
                        <div className="aspect-video bg-gray-100 rounded-lg mb-3 overflow-hidden relative">
                          {template.thumbnail_url ? (
                            <img
                              src={template.thumbnail_url}
                              alt={template.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Activity className="h-8 w-8 text-gray-400" />
                            </div>
                          )}
                          
                          {/* Selection Indicator */}
                          {isSelected && (
                            <div className="absolute top-2 right-2 bg-blue-600 text-white rounded-full p-1">
                              <Check className="h-4 w-4" />
                            </div>
                          )}
                          
                          {/* Current Template Indicator */}
                          {isCurrent && (
                            <div className="absolute top-2 left-2">
                              <Badge className="bg-green-600 text-white">
                                Sedang Digunakan
                              </Badge>
                            </div>
                          )}
                        </div>

                        {/* Template Info */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <h3 className="font-medium text-gray-900 line-clamp-1">
                              {template.name}
                            </h3>
                            {template.price > 0 ? (
                              <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                                <Star className="h-3 w-3 mr-1" />
                                Premium
                              </Badge>
                            ) : (
                              <Badge variant="secondary">Free</Badge>
                            )}
                          </div>
                          
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {template.description}
                          </p>
                          
                          <div className="flex items-center justify-between">
                            <Badge variant="outline">{template.category}</Badge>
                            <div className="flex items-center space-x-1">
                              {template.status.is_featured && (
                                <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 text-xs">
                                  Featured
                                </Badge>
                              )}
                              {template.status.is_new && (
                                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
                                  New
                                </Badge>
                              )}
                              {template.status.is_trending && (
                                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs">
                                  Trending
                                </Badge>
                              )}
                            </div>
                          </div>

                          {template.price > 0 && (
                            <div className="text-right">
                              <span className="text-lg font-bold text-green-600">
                                Rp {template.price.toLocaleString()}
                              </span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}

            {!loading && filteredTemplates.length === 0 && (
              <div className="text-center py-12">
                <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Tidak ada template ditemukan
                </h3>
                <p className="text-gray-600">
                  Coba ubah kata kunci pencarian atau filter kategori
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-6 border-t">
          <div className="text-sm text-gray-600">
            {selectedTemplate && selectedTemplate !== currentTemplate ? (
              <span>Template terpilih: <strong>{getTemplateName(selectedTemplate)}</strong></span>
            ) : (
              <span>Pilih template untuk mengubah tampilan undangan</span>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={onClose} disabled={saving}>
              Batal
            </Button>
            <Button 
              onClick={handleSelectTemplate} 
              disabled={saving || !selectedTemplate || selectedTemplate === currentTemplate}
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Menyimpan...
                </>
              ) : (
                'Gunakan Template'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
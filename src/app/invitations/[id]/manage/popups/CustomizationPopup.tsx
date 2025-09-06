'use client'

import { useState, useEffect, useCallback } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { X, Upload, Image as ImageIcon, Type, Quote, FileText } from 'lucide-react'
import { toast } from 'sonner'

interface CustomizationImage {
  key: string
  label: string
  description: string
  required: boolean
}

interface CustomizationText {
  key: string
  label: string
  description: string
  type: 'text' | 'textarea'
  required: boolean
  default?: string
}

interface TemplateCustomization {
  images?: CustomizationImage[]
  quotes?: CustomizationText[]
  static_texts?: CustomizationText[]
}

interface CustomizationPopupProps {
  data: Record<string, unknown>
  template: {
    config: Record<string, unknown>
  }
  onSave: (data: Record<string, unknown>) => void
  onClose: () => void
}


export default function CustomizationPopup({ data, template, onSave, onClose }: CustomizationPopupProps) {
  // Get customization config from template
  const customizationConfig = (template.config as { customization?: TemplateCustomization })?.customization || {
    images: [],
    quotes: [],
    static_texts: []
  }

  // Create dynamic form data based on template config
  const createInitialFormData = () => {
    const formData: Record<string, unknown> = {}

    // Initialize image fields
    customizationConfig.images?.forEach(image => {
      formData[image.key] = (data as Record<string, unknown>)?.[image.key] || ''
    })

    // Initialize quote fields
    customizationConfig.quotes?.forEach(quote => {
      formData[quote.key] = (data as Record<string, unknown>)?.[quote.key] || quote.default || ''
    })

    // Initialize static text fields
    customizationConfig.static_texts?.forEach(text => {
      formData[text.key] = (data as Record<string, unknown>)?.[text.key] || text.default || ''
    })

    return formData
  }

  const [formData, setFormData] = useState<Record<string, unknown>>(createInitialFormData)

  useEffect(() => {
    setFormData(createInitialFormData())
  }, [data, template])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Filter out empty values before saving
    const filteredData = Object.fromEntries(
      Object.entries(formData).filter(([_, value]) => value !== '')
    )
    onSave(filteredData)
    onClose()
  }

  const handleFileUpload = async (file: File, fieldName: string) => {
    if (!file) return

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 10MB')
      return
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar')
      return
    }

    const formDataUpload = new FormData()
    formDataUpload.append('file', file)

    try {
      const response = await fetch('/api/files', {
        method: 'POST',
        body: formDataUpload,
      })

      if (!response.ok) {
        throw new Error('Upload failed')
      }

      const result = await response.json()
      setFormData(prev => ({ ...prev, [fieldName]: result.file.r2_url }))
      toast.success('Gambar berhasil diupload!')
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('Gagal upload gambar')
    }
  }

  const TextField = useCallback(({
    fieldName,
    currentValue,
    textConfig
  }: {
    fieldName: string
    currentValue: string
    textConfig: CustomizationText
  }) => (
    <div className="space-y-2">
      <Label htmlFor={fieldName} className="text-sm font-medium">
        {textConfig.label}
        {textConfig.required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      {textConfig.type === 'textarea' ? (
        <Textarea
          id={fieldName}
          value={currentValue}
          onChange={(e) => setFormData(prev => ({ ...prev, [fieldName]: e.target.value }))}
          placeholder={textConfig.description}
          rows={4}
          className="resize-none"
        />
      ) : (
        <Input
          id={fieldName}
          value={currentValue}
          onChange={(e) => setFormData(prev => ({ ...prev, [fieldName]: e.target.value }))}
          placeholder={textConfig.description}
        />
      )}
      <p className="text-xs text-gray-500">{textConfig.description}</p>
    </div>
  ), [])

  const ImageUploadField = useCallback(({
    fieldName,
    currentImage
  }: {
    fieldName: string
    currentImage: string
  }) => (
    <div className="space-y-3">
      {currentImage ? (
        <div className="space-y-3">
          <div className="relative group w-full">
            <div className="aspect-video w-full rounded-lg overflow-hidden bg-gray-100 border">
              <img
                src={currentImage}
                alt="Uploaded image"
                className="w-full h-full object-cover"
              />
            </div>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, [fieldName]: '' }))}
              className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
              title="Hapus gambar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="text-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => document.getElementById(`${fieldName}-input`)?.click()}
            >
              <Upload className="h-4 w-4 mr-2" />
              Ganti Gambar
            </Button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => document.getElementById(`${fieldName}-input`)?.click()}
          className="border-2 border-dashed border-gray-300 rounded-lg p-6 cursor-pointer hover:border-blue-400 transition-colors bg-blue-50"
        >
          <div className="text-center">
            <ImageIcon className="mx-auto h-10 w-10 text-blue-400 mb-3" />
            <p className="text-gray-600 text-sm mb-2">
              Klik untuk memilih gambar
            </p>
            <p className="text-xs text-gray-500">
              PNG, JPG, WebP, GIF • Maksimal 10MB
            </p>
          </div>
        </div>
      )}

      <input
        id={`${fieldName}-input`}
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) {
            handleFileUpload(file, fieldName)
          }
        }}
        className="hidden"
      />
    </div>
  ), [])

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5" />
            Customisasi Undangan
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Tabs defaultValue="images" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="images" className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                Foto
              </TabsTrigger>
              <TabsTrigger value="quotes" className="flex items-center gap-2">
                <Quote className="h-4 w-4" />
                Quotes
              </TabsTrigger>
              <TabsTrigger value="texts" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Teks
              </TabsTrigger>
            </TabsList>

            {/* Images Tab */}
            <TabsContent value="images" className="space-y-6">
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5 text-blue-600" />
                  <h2 className="text-xl font-semibold text-gray-900">Kustomisasi Gambar</h2>
                </div>
                {customizationConfig.images && customizationConfig.images.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {customizationConfig.images.map((image, index) => (
                      <Card key={image.key}>
                        <CardContent className="pt-6">
                          <div className="space-y-4">
                            <div className="flex items-center gap-2">
                              <ImageIcon className="h-5 w-5 text-blue-600" />
                              <div>
                                <h3 className="text-lg font-semibold text-gray-900">
                                  {image.label}
                                  {image.required && <span className="text-red-500 ml-1">*</span>}
                                </h3>
                                <p className="text-sm text-gray-600">{image.description}</p>
                              </div>
                            </div>
                            <ImageUploadField
                              fieldName={image.key}
                              currentImage={(formData[image.key] as string) || ''}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <ImageIcon className="h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-gray-500 text-center">
                        Template ini tidak memerlukan gambar customisasi tambahan
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            {/* Quotes Tab */}
            <TabsContent value="quotes" className="space-y-6">
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <Quote className="h-5 w-5 text-purple-600" />
                  <h2 className="text-xl font-semibold text-gray-900">Kustomisasi Quotes</h2>
                </div>
                {customizationConfig.quotes && customizationConfig.quotes.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6">
                    {customizationConfig.quotes.map((quote) => (
                      <Card key={quote.key}>
                        <CardContent className="pt-6">
                          <TextField
                            fieldName={quote.key}
                            currentValue={(formData[quote.key] as string) || ''}
                            textConfig={quote}
                          />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <Quote className="h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-gray-500 text-center">
                        Template ini tidak memiliki quotes yang dapat dikustomisasi
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            {/* Static Texts Tab */}
            <TabsContent value="texts" className="space-y-6">
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-green-600" />
                  <h2 className="text-xl font-semibold text-gray-900">Kustomisasi Teks Statis</h2>
                </div>
                {customizationConfig.static_texts && customizationConfig.static_texts.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6">
                    {customizationConfig.static_texts.map((text) => (
                      <Card key={text.key}>
                        <CardContent className="pt-6">
                          <TextField
                            fieldName={text.key}
                            currentValue={(formData[text.key] as string) || ''}
                            textConfig={text}
                          />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <FileText className="h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-gray-500 text-center">
                        Template ini tidak memiliki teks statis yang dapat dikustomisasi
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit">
              Simpan Customisasi
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
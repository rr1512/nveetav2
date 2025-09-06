'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { MainLayout } from '@/components/layout/MainLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Eye } from 'lucide-react'
import { ImageUpload } from '@/components/ImageUpload'
import Link from 'next/link'
import { toast } from 'sonner'
import type { User } from '@/lib/supabase'

interface Template {
  id: string
  name: string
  description: string
  thumbnail: string
  category: string
  fields: Array<{
    key: string
    label: string
    type: string
    default?: string
    required: boolean
  }>
}

interface CreateInvitationClientProps {
  user: User
}

export function CreateInvitationClient({ user }: CreateInvitationClientProps) {
  const router = useRouter()
  const [templates, setTemplates] = useState<Template[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null)
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [uploadedImages, setUploadedImages] = useState<unknown[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [step, setStep] = useState<'slug' | 'template' | 'form' | 'gallery' | 'publish'>('slug')

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const response = await fetch('/api/templates')
        const data = await response.json()
        setTemplates(data.templates || [])
      } catch (error) {
        console.error('Error fetching templates:', error)
        toast.error('Gagal memuat template')
      }
    }
    
    fetchTemplates()
  }, [])

  const handleSlugNext = async () => {
    if (!slug.trim()) {
      toast.error('Slug tidak boleh kosong')
      return
    }

    // Validate slug format
    const slugRegex = /^[a-z0-9-]+$/;
    if (!slugRegex.test(slug)) {
      toast.error('Slug hanya boleh berisi huruf kecil, angka, dan tanda strip (-)')
      return
    }

    // Create empty invitation
    try {
      const response = await fetch('/api/invitations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: `Undangan ${slug}`, // Default title
          slug,
          template_name: 'classic-wedding', // Default template
          detail_mempelai: {},
          music_url: null,
          love_story: [],
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Gagal membuat undangan')
      }

      toast.success('Undangan berhasil dibuat!')

      // Redirect to manage page
      router.push(`/invitations/${data.invitation.id}/manage`)
    } catch (error) {
      console.error('Error creating invitation:', error)
      toast.error(error instanceof Error ? error.message : 'Gagal membuat undangan')
    }
  }

  const handleTemplateSelect = (template: Template) => {
    setSelectedTemplate(template)

    // Initialize form data with default values
    const initialData: Record<string, string> = {}
    template.fields.forEach(field => {
      if (field.default) {
        initialData[field.key] = field.default
      }
    })
    setFormData(initialData)
    setStep('form')
  }

  const handleInputChange = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }))
  }

  const handleFormSubmit = () => {
    if (!selectedTemplate || !title) {
      toast.error('Harap lengkapi semua field yang wajib diisi')
      return
    }

    // Validate required fields
    const missingFields = selectedTemplate.fields
      .filter(field => field.required && !formData[field.key])
      .map(field => field.label)

    if (missingFields.length > 0) {
      toast.error(`Field wajib belum diisi: ${missingFields.join(', ')}`)
      return
    }

    setStep('gallery')
  }

  const handlePublish = async (publishNow: boolean) => {
    setIsLoading(true)

    try {
      const response = await fetch('/api/invitations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          slug,
          template_name: selectedTemplate!.id,
          detail_mempelai: {
            ...formData,
            gallery: uploadedImages.map(img => (img as { url: string }).url) // Send gallery URLs to detail_mempelai
          },
          cover_image_id: uploadedImages.length > 0 ? (uploadedImages[0] as { id: string }).id : undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Gagal membuat undangan')
      }

      // If user wants to publish now, update the status
      if (publishNow) {
        const publishResponse = await fetch(`/api/invitations/${data.invitation.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            is_published: true
          }),
        })

        if (!publishResponse.ok) {
          console.warn('Failed to publish invitation, but invitation was created')
        }
      }

      toast.success(`Undangan berhasil dibuat${publishNow ? ' dan dipublish' : ' sebagai draft'}!`)
      router.push('/invitations')
    } catch (error) {
      console.error('Error creating invitation:', error)
      toast.error(error instanceof Error ? error.message : 'Gagal membuat undangan')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <MainLayout user={user}>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/invitations">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Buat Undangan Baru</h1>
            <p className="text-gray-600 mt-2">
              {step === 'slug' && 'Tentukan URL undangan Anda'}
              {step === 'template' && 'Pilih template untuk undangan Anda'}
              {step === 'form' && 'Isi detail undangan'}
              {step === 'gallery' && 'Upload foto dan gambar undangan'}
              {step === 'publish' && 'Publish undangan sekarang?'}
            </p>
          </div>
        </div>

        {step === 'slug' && (
          <div className="max-w-2xl">
            <Card>
              <CardHeader>
                <CardTitle>URL Undangan</CardTitle>
                <p className="text-sm text-gray-600">
                  Tentukan URL yang mudah diingat untuk undangan Anda
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-700">
                    {process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/
                  </span>
                  <Input
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                    placeholder="undangan-pernikahan-saya"
                    className="flex-1"
                  />
                </div>

                <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                  <p><strong>Contoh URL:</strong></p>
                  <p>{process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/pernikahan-sarah-john</p>
                  <p>{process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/wisuda-michael</p>
                </div>

                <div className="text-sm text-gray-500">
                  <p>• Hanya huruf kecil, angka, dan tanda strip (-)</p>
                  <p>• Tidak boleh ada spasi</p>
                  <p>• URL harus unik</p>
                </div>

                <div className="pt-4">
                  <Button onClick={handleSlugNext} className="w-full">
                    Lanjutkan ke Template
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {step === 'gallery' && selectedTemplate && (
          <div className="max-w-4xl">
            <Card>
              <CardHeader>
                <CardTitle>📸 Gallery Undangan</CardTitle>
                <p className="text-sm text-gray-600">
                  Upload foto dan gambar untuk mempercantik undangan Anda
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <ImageUpload
                  onImagesChange={setUploadedImages}
                  maxImages={5}
                  maxSizeMB={5}
                />

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">💡 Tips</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Upload foto couple untuk cover undangan</li>
                    <li>• Tambahkan foto venue atau dekorasi</li>
                    <li>• Gunakan gambar berkualitas tinggi</li>
                    <li>• Maksimal 5 gambar per undangan</li>
                  </ul>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={() => setStep('publish')}
                    className="flex-1"
                  >
                    Lanjutkan ke Publish
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setStep('form')}
                  >
                    Kembali ke Form
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {step === 'publish' && selectedTemplate && (
          <div className="max-w-2xl">
            <Card>
              <CardHeader>
                <CardTitle>🎉 Undangan Siap Dipublish!</CardTitle>
                <p className="text-sm text-gray-600">
                  Undangan Anda sudah siap. Pilih opsi di bawah ini:
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-2">Ringkasan Undangan</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Judul:</span>
                      <span className="font-medium">{title}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">URL:</span>
                      <code className="text-xs bg-white px-2 py-1 rounded">
                        {process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/{slug}
                      </code>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Template:</span>
                      <span className="font-medium">{selectedTemplate.name}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="border border-green-200 bg-green-50 p-4 rounded-lg">
                    <h4 className="font-medium text-green-800 mb-2">🚀 Publish Sekarang</h4>
                    <p className="text-sm text-green-700 mb-3">
                      Undangan langsung aktif dan bisa dibagikan ke tamu undangan
                    </p>
                    <Button
                      onClick={() => handlePublish(true)}
                      disabled={isLoading}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      {isLoading ? 'Mempublish...' : 'Ya, Publish Sekarang'}
                    </Button>
                  </div>

                  <div className="border border-orange-200 bg-orange-50 p-4 rounded-lg">
                    <h4 className="font-medium text-orange-800 mb-2">📝 Simpan sebagai Draft</h4>
                    <p className="text-sm text-orange-700 mb-3">
                      Simpan dulu, publish nanti dari halaman edit
                    </p>
                    <Button
                      onClick={() => handlePublish(false)}
                      disabled={isLoading}
                      variant="outline"
                      className="w-full border-orange-300 text-orange-700 hover:bg-orange-100"
                    >
                      {isLoading ? 'Menyimpan...' : 'Simpan sebagai Draft'}
                    </Button>
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setStep('gallery')}
                    className="flex-1"
                  >
                    Kembali ke Gallery
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {step === 'template' && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {templates.map((template) => (
              <Card
                key={template.id}
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => handleTemplateSelect(template)}
              >
                <CardHeader>
                  <div className="aspect-video bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
                    <span className="text-gray-500 text-sm">Preview</span>
                  </div>
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                  <Badge variant="outline" className="w-fit">
                    {template.category}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-sm">{template.description}</p>
                  <Button className="w-full mt-4">
                    Pilih Template
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {step === 'form' && selectedTemplate && (
          <div className="max-w-2xl">
            <Card>
              <CardHeader>
                <CardTitle>Detail Undangan - {selectedTemplate.name}</CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setStep('template')}
                  >
                    Kembali ke Template
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setStep('slug')}
                  >
                    Ubah URL
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="title">Judul Undangan *</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Undangan Pernikahan Sarah & John"
                    className="mt-2"
                  />
                </div>

                {selectedTemplate.fields.map((field) => (
                  <div key={field.key}>
                    <Label htmlFor={field.key}>
                      {field.label} {field.required && '*'}
                    </Label>
                    {field.type === 'textarea' ? (
                      <Textarea
                        id={field.key}
                        value={formData[field.key] || ''}
                        onChange={(e) => handleInputChange(field.key, e.target.value)}
                        placeholder={field.default}
                        className="mt-2"
                        rows={3}
                      />
                    ) : field.type === 'image' ? (
                      <div className="mt-2">
                        <Input
                          id={field.key}
                          type="url"
                          value={formData[field.key] || ''}
                          onChange={(e) => handleInputChange(field.key, e.target.value)}
                          placeholder="URL gambar (opsional)"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Masukkan URL gambar atau upload nanti
                        </p>
                      </div>
                    ) : (
                      <Input
                        id={field.key}
                        type={field.type}
                        value={formData[field.key] || ''}
                        onChange={(e) => handleInputChange(field.key, e.target.value)}
                        placeholder={field.default}
                        className="mt-2"
                      />
                    )}
                  </div>
                ))}

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={handleFormSubmit}
                    disabled={isLoading || !title}
                    className="flex-1"
                  >
                    {isLoading ? 'Memproses...' : 'Lanjutkan ke Gallery'}
                  </Button>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Preview
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </MainLayout>
  )
}
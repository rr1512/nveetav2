'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import AdminLayout from '@/components/layout/AdminLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft, 
  Plus, 
  Folder,
  FileText,
  Image,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react'
import Link from 'next/link'

interface TemplateFolder {
  folder_name: string
  name: string
  description: string
  category: string
  has_config: boolean
  has_assets: boolean
  config: any
}

export default function AdminAddTemplatePage() {
  const router = useRouter()
  const [adminUser, setAdminUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [availableFolders, setAvailableFolders] = useState<TemplateFolder[]>([])
  const [selectedFolder, setSelectedFolder] = useState<string>('')
  const [formData, setFormData] = useState({
    price: 0,
    is_premium: false
  })
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get admin user
        const adminResponse = await fetch('/api/auth/me')
        if (adminResponse.ok) {
          const adminData = await adminResponse.json()
          setAdminUser(adminData.user)
        } else {
          router.push('/login')
          return
        }

        // Get available template folders
        const response = await fetch('/api/admin/templates/scan')
        if (response.ok) {
          const data = await response.json()
          setAvailableFolders(data.folders || [])
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedFolder) return

    setSubmitting(true)
    setError('')

    try {
      const response = await fetch('/api/admin/templates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          folder_name: selectedFolder,
          price: formData.price,
          is_premium: formData.is_premium
        }),
      })

      if (response.ok) {
        router.push('/admin/templates')
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to create template')
      }
    } catch (error) {
      setError('An error occurred while creating the template')
    } finally {
      setSubmitting(false)
    }
  }

  const selectedFolderData = availableFolders.find(f => f.folder_name === selectedFolder)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!adminUser) {
    return null
  }

  return (
    <AdminLayout user={adminUser}>
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Link href="/admin/templates">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Add New Template</h1>
            <p className="text-gray-600 mt-2">
              Tambahkan template baru dari folder yang tersedia
            </p>
          </div>
        </div>

        {availableFolders.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <Folder className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Available Templates</h3>
                <p className="text-gray-500 mb-4">
                  Tidak ada folder template yang tersedia untuk ditambahkan.
                </p>
                <p className="text-sm text-gray-400">
                  Pastikan template folder sudah ada di <code>src/templates/</code> dan belum ditambahkan ke database.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Template Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Select Template Folder</CardTitle>
                <CardDescription>
                  Pilih folder template yang akan ditambahkan ke database
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="folder">Template Folder</Label>
                    <Select value={selectedFolder} onValueChange={setSelectedFolder}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a template folder" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableFolders.map((folder) => (
                          <SelectItem key={folder.folder_name} value={folder.folder_name}>
                            <div className="flex items-center space-x-2">
                              <Folder className="h-4 w-4" />
                              <span>{folder.folder_name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedFolderData && (
                    <div className="bg-gray-50 border rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">Template Information</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center space-x-2">
                          <FileText className="h-4 w-4 text-gray-400" />
                          <span><strong>Name:</strong> {selectedFolderData.name}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span><strong>Description:</strong> {selectedFolderData.description}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{selectedFolderData.category}</Badge>
                        </div>
                        <div className="flex items-center space-x-4 mt-3">
                          <div className="flex items-center space-x-1">
                            {selectedFolderData.has_config ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-yellow-500" />
                            )}
                            <span className="text-xs">Config</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            {selectedFolderData.has_assets ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-yellow-500" />
                            )}
                            <span className="text-xs">Assets</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Template Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Template Settings</CardTitle>
                <CardDescription>
                  Konfigurasi template yang akan ditambahkan
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Price (Rp)</Label>
                    <Input
                      id="price"
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                      placeholder="0"
                      min="0"
                    />
                    <p className="text-xs text-gray-500">
                      Set to 0 for free template
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="is_premium">Template Type</Label>
                    <Select 
                      value={formData.is_premium ? 'premium' : 'free'} 
                      onValueChange={(value) => setFormData({ ...formData, is_premium: value === 'premium' })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select template type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="free">Free Template</SelectItem>
                        <SelectItem value="premium">Premium Template</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {error && (
                    <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
                      {error}
                    </div>
                  )}

                  <div className="flex space-x-3 pt-4">
                    <Button type="submit" disabled={!selectedFolder || submitting}>
                      {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      <Plus className="mr-2 h-4 w-4" />
                      Add Template
                    </Button>
                    <Link href="/admin/templates">
                      <Button type="button" variant="outline">
                        Cancel
                      </Button>
                    </Link>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
import { getCurrentAdminUser } from '@/lib/admin'
import { redirect } from 'next/navigation'
import AdminLayout from '@/components/layout/AdminLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { ArrowLeft, Upload, FileText, Image, Code, Settings } from 'lucide-react'
import Link from 'next/link'

export default async function AdminTemplateUploadPage() {
  const adminUser = await getCurrentAdminUser()

  if (!adminUser) {
    redirect('/login')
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
            <h1 className="text-3xl font-bold text-gray-900">Upload Template Baru</h1>
            <p className="text-gray-600 mt-2">
              Upload template undangan baru ke sistem
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upload Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Template Files */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>Template Files</span>
                </CardTitle>
                <CardDescription>
                  Upload file-file template yang diperlukan
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="html-file">HTML Template *</Label>
                  <Input
                    id="html-file"
                    type="file"
                    accept=".html"
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    File HTML utama template
                  </p>
                </div>

                <div>
                  <Label htmlFor="css-file">CSS Styles *</Label>
                  <Input
                    id="css-file"
                    type="file"
                    accept=".css"
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    File CSS untuk styling template
                  </p>
                </div>

                <div>
                  <Label htmlFor="js-file">JavaScript (Optional)</Label>
                  <Input
                    id="js-file"
                    type="file"
                    accept=".js"
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    File JavaScript untuk interaksi
                  </p>
                </div>

                <div>
                  <Label htmlFor="config-file">Config JSON *</Label>
                  <Input
                    id="config-file"
                    type="file"
                    accept=".json"
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    File konfigurasi template
                  </p>
                </div>

                <div>
                  <Label htmlFor="assets">Assets (Images, Fonts, etc.)</Label>
                  <Input
                    id="assets"
                    type="file"
                    multiple
                    accept="image/*,.woff,.woff2,.ttf,.eot"
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    File assets seperti gambar, font, dan icon
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Template Metadata */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="h-5 w-5" />
                  <span>Template Metadata</span>
                </CardTitle>
                <CardDescription>
                  Informasi dasar tentang template
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="template-name">Nama Template *</Label>
                  <Input
                    id="template-name"
                    placeholder="Contoh: Modern Wedding"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="template-description">Deskripsi *</Label>
                  <Textarea
                    id="template-description"
                    placeholder="Deskripsi singkat tentang template..."
                    rows={3}
                    className="mt-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Kategori *</Label>
                    <Select>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Pilih kategori" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="wedding">Wedding</SelectItem>
                        <SelectItem value="birthday">Birthday</SelectItem>
                        <SelectItem value="anniversary">Anniversary</SelectItem>
                        <SelectItem value="graduation">Graduation</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="version">Version</Label>
                    <Input
                      id="version"
                      placeholder="1.0.0"
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="price">Harga (Rp)</Label>
                  <Input
                    id="price"
                    type="number"
                    placeholder="0"
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Kosongkan untuk template gratis
                  </p>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Switch id="is-premium" />
                    <Label htmlFor="is-premium">Premium Template</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch id="is-active" defaultChecked />
                    <Label htmlFor="is-active">Active</Label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Preview & Actions */}
          <div className="space-y-6">
            {/* Preview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Image className="h-5 w-5" />
                  <span>Preview</span>
                </CardTitle>
                <CardDescription>
                  Preview template yang akan diupload
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <Upload className="h-12 w-12 mx-auto mb-2" />
                    <p className="text-sm">Upload files untuk preview</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Upload Instructions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Code className="h-5 w-5" />
                  <span>Upload Instructions</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="font-medium">Template Structure:</p>
                    <ul className="list-disc list-inside text-gray-600 mt-1 space-y-1">
                      <li>HTML file harus valid</li>
                      <li>CSS file untuk styling</li>
                      <li>Config JSON untuk customization</li>
                      <li>Assets dalam folder terpisah</li>
                    </ul>
                  </div>
                  
                  <div>
                    <p className="font-medium">Required Variables:</p>
                    <ul className="list-disc list-inside text-gray-600 mt-1 space-y-1">
                      <li>{'{{bride_name}}'} - Nama mempelai wanita</li>
                      <li>{'{{groom_name}}'} - Nama mempelai pria</li>
                      <li>{'{{event_date}}'} - Tanggal acara</li>
                      <li>{'{{event_location}}'} - Lokasi acara</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="space-y-3">
              <Button className="w-full">
                <Upload className="h-4 w-4 mr-2" />
                Upload Template
              </Button>
              <Button variant="outline" className="w-full">
                Save as Draft
              </Button>
              <Link href="/admin/templates">
                <Button variant="ghost" className="w-full">
                  Cancel
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
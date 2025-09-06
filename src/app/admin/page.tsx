import { getCurrentAdminUser } from '@/lib/admin'
import { redirect } from 'next/navigation'
import AdminLayout from '@/components/layout/AdminLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Palette, Eye, TrendingUp } from 'lucide-react'

export default async function AdminDashboardPage() {
  const adminUser = await getCurrentAdminUser()

  if (!adminUser) {
    redirect('/login')
  }

  // Mock data untuk dashboard
  const stats = {
    totalUsers: 1250,
    totalTemplates: 8,
    totalInvitations: 3420,
    totalViews: 15680
  }

  const recentActivity = [
    {
      id: 1,
      type: 'template_upload',
      message: 'Template "Modern Wedding" berhasil diupload',
      timestamp: '2 jam yang lalu',
      user: 'Admin'
    },
    {
      id: 2,
      type: 'user_registration',
      message: 'User baru mendaftar: john@example.com',
      timestamp: '4 jam yang lalu',
      user: 'System'
    },
    {
      id: 3,
      type: 'invitation_created',
      message: 'Undangan baru dibuat: "Pernikahan Sarah & Ahmad"',
      timestamp: '6 jam yang lalu',
      user: 'User'
    }
  ]

  return (
    <AdminLayout user={adminUser}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Admin</h1>
          <p className="text-gray-600 mt-2">
            Selamat datang kembali, {adminUser.name}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                +12% dari bulan lalu
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Templates</CardTitle>
              <Palette className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTemplates}</div>
              <p className="text-xs text-muted-foreground">
                +2 template baru bulan ini
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Undangan</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalInvitations.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                +8% dari bulan lalu
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalViews.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                +15% dari bulan lalu
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Aktivitas Terbaru</CardTitle>
              <CardDescription>
                Aktivitas sistem dalam 24 jam terakhir
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">{activity.message}</p>
                      <p className="text-xs text-gray-500">
                        {activity.timestamp} • {activity.user}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Template Populer</CardTitle>
              <CardDescription>
                Template yang paling banyak digunakan
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Classic Wedding</p>
                    <p className="text-xs text-gray-500">Template klasik</p>
                  </div>
                  <div className="text-sm font-medium">1,234 uses</div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Modern Wedding</p>
                    <p className="text-xs text-gray-500">Template modern</p>
                  </div>
                  <div className="text-sm font-medium">987 uses</div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Vintage Wedding</p>
                    <p className="text-xs text-gray-500">Template vintage</p>
                  </div>
                  <div className="text-sm font-medium">654 uses</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Aksi Cepat</CardTitle>
            <CardDescription>
              Tindakan yang sering dilakukan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <a
                href="/admin/templates"
                className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Palette className="h-8 w-8 text-blue-500" />
                <div>
                  <p className="font-medium">Kelola Template</p>
                  <p className="text-sm text-gray-500">Upload dan edit template</p>
                </div>
              </a>
              
              <a
                href="/admin/analytics"
                className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <TrendingUp className="h-8 w-8 text-green-500" />
                <div>
                  <p className="font-medium">Lihat Analytics</p>
                  <p className="text-sm text-gray-500">Statistik penggunaan</p>
                </div>
              </a>
              
              <a
                href="/admin/users"
                className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Users className="h-8 w-8 text-purple-500" />
                <div>
                  <p className="font-medium">Kelola Users</p>
                  <p className="text-sm text-gray-500">Manajemen pengguna</p>
                </div>
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
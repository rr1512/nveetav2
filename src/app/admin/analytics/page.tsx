import { getCurrentAdminUser } from '@/lib/admin'
import { redirect } from 'next/navigation'
import AdminLayout from '@/components/layout/AdminLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  TrendingUp, 
  Users, 
  Eye, 
  Palette,
  Download,
  Calendar,
  BarChart3
} from 'lucide-react'

export default async function AdminAnalyticsPage() {
  const adminUser = await getCurrentAdminUser()

  if (!adminUser) {
    redirect('/login')
  }

  // Mock data untuk analytics
  const overviewStats = {
    totalUsers: 1250,
    totalInvitations: 3420,
    totalViews: 15680,
    totalTemplates: 8,
    userGrowth: 12.5,
    invitationGrowth: 8.3,
    viewGrowth: 15.2,
    templateGrowth: 2.1
  }

  const templateStats = [
    { name: 'Classic Wedding', usage: 1234, revenue: 0, growth: 5.2 },
    { name: 'Modern Wedding', usage: 987, revenue: 49350000, growth: 12.8 },
    { name: 'Vintage Wedding', usage: 654, revenue: 49050000, growth: 8.1 },
    { name: 'Garden Wedding', usage: 432, revenue: 0, growth: -2.3 },
    { name: 'Minimalist Wedding', usage: 321, revenue: 16050000, growth: 15.6 }
  ]

  const monthlyData = [
    { month: 'Jan', users: 120, invitations: 280, views: 1200 },
    { month: 'Feb', users: 135, invitations: 320, views: 1450 },
    { month: 'Mar', users: 150, invitations: 380, views: 1680 },
    { month: 'Apr', users: 165, invitations: 420, views: 1920 },
    { month: 'May', users: 180, invitations: 480, views: 2100 },
    { month: 'Jun', users: 195, invitations: 520, views: 2350 }
  ]

  return (
    <AdminLayout user={adminUser}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
            <p className="text-gray-600 mt-2">
              Statistik dan analitik penggunaan platform
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Select defaultValue="6months">
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1month">1 Bulan</SelectItem>
                <SelectItem value="3months">3 Bulan</SelectItem>
                <SelectItem value="6months">6 Bulan</SelectItem>
                <SelectItem value="1year">1 Tahun</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overviewStats.totalUsers.toLocaleString()}</div>
              <p className="text-xs text-green-600 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" />
                +{overviewStats.userGrowth}% dari bulan lalu
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Undangan</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overviewStats.totalInvitations.toLocaleString()}</div>
              <p className="text-xs text-green-600 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" />
                +{overviewStats.invitationGrowth}% dari bulan lalu
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overviewStats.totalViews.toLocaleString()}</div>
              <p className="text-xs text-green-600 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" />
                +{overviewStats.viewGrowth}% dari bulan lalu
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Templates</CardTitle>
              <Palette className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overviewStats.totalTemplates}</div>
              <p className="text-xs text-green-600 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" />
                +{overviewStats.templateGrowth}% dari bulan lalu
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly Growth Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Pertumbuhan Bulanan</CardTitle>
              <CardDescription>
                Trend pertumbuhan users, undangan, dan views
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center text-gray-500">
                  <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                  <p>Chart akan ditampilkan di sini</p>
                  <p className="text-sm">(Integrasi dengan chart library)</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Template Usage Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Penggunaan Template</CardTitle>
              <CardDescription>
                Template yang paling banyak digunakan
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center text-gray-500">
                  <Palette className="h-12 w-12 mx-auto mb-2" />
                  <p>Pie Chart akan ditampilkan di sini</p>
                  <p className="text-sm">(Integrasi dengan chart library)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Template Performance Table */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Template</CardTitle>
            <CardDescription>
              Detail penggunaan dan revenue per template
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Template</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Usage</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Revenue</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Growth</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Conversion</th>
                  </tr>
                </thead>
                <tbody>
                  {templateStats.map((template, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div className="font-medium">{template.name}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-medium">{template.usage.toLocaleString()}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-medium">
                          {template.revenue > 0 ? `Rp ${template.revenue.toLocaleString()}` : 'Free'}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className={`flex items-center ${
                          template.growth >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          <TrendingUp className={`h-3 w-3 mr-1 ${
                            template.growth < 0 ? 'rotate-180' : ''
                          }`} />
                          {Math.abs(template.growth)}%
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-medium">
                          {template.revenue > 0 ? 
                            `${((template.revenue / template.usage) * 100).toFixed(1)}%` : 
                            'N/A'
                          }
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Templates</CardTitle>
              <CardDescription>
                Template dengan performa terbaik bulan ini
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {templateStats.slice(0, 3).map((template, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium">{template.name}</p>
                        <p className="text-sm text-gray-500">{template.usage} uses</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        {template.revenue > 0 ? `Rp ${template.revenue.toLocaleString()}` : 'Free'}
                      </p>
                      <p className={`text-sm ${
                        template.growth >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {template.growth >= 0 ? '+' : ''}{template.growth}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>User Activity</CardTitle>
              <CardDescription>
                Aktivitas pengguna dalam 7 hari terakhir
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">New Registrations</p>
                    <p className="text-sm text-gray-500">Users yang mendaftar</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">45</p>
                    <p className="text-sm text-green-600">+12%</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Active Users</p>
                    <p className="text-sm text-gray-500">Users yang aktif</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">1,180</p>
                    <p className="text-sm text-green-600">+8%</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Template Downloads</p>
                    <p className="text-sm text-gray-500">Template yang didownload</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">234</p>
                    <p className="text-sm text-green-600">+15%</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  )
}
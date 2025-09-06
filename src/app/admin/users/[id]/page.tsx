'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import AdminLayout from '@/components/layout/AdminLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Mail, 
  Calendar, 
  FileText, 
  Image,
  Eye,
  EyeOff
} from 'lucide-react'
import Link from 'next/link'
import EditUserModal from '@/components/admin/EditUserModal'

interface User {
  id: string
  email: string
  name: string
  role: 'user' | 'admin' | 'super_admin'
  is_suspended?: boolean
  created_at: string
}

interface UserStats {
  totalInvitations: number
  publishedInvitations: number
  totalFiles: number
  totalFileSize: number
}

export default function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const router = useRouter()
  const [adminUser, setAdminUser] = useState<any>(null)
  const [user, setUser] = useState<User | null>(null)
  const [stats, setStats] = useState<UserStats>({ totalInvitations: 0, publishedInvitations: 0, totalFiles: 0, totalFileSize: 0 })
  const [loading, setLoading] = useState(true)
  const [showEditModal, setShowEditModal] = useState(false)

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

        // Get user data
        const resolvedParams = await params
        const response = await fetch(`/api/admin/users/${resolvedParams.id}`)
        
        if (response.ok) {
          const data = await response.json()
          setUser(data.user)
          setStats(data.stats)
        } else if (response.status === 404) {
          router.push('/admin/users')
        }
      } catch (error) {
        console.error('Error fetching data:', error)
        router.push('/admin/users')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [params, router])

  const refreshData = () => {
    // Refetch user data
    const fetchUserData = async () => {
      try {
        const resolvedParams = await params
        const response = await fetch(`/api/admin/users/${resolvedParams.id}`)
        if (response.ok) {
          const data = await response.json()
          setUser(data.user)
          setStats(data.stats)
        }
      } catch (error) {
        console.error('Error refreshing user data:', error)
      }
    }
    fetchUserData()
  }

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

  if (!adminUser || !user) {
    return null
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'super_admin':
        return <Badge className="bg-red-100 text-red-800">Super Admin</Badge>
      case 'admin':
        return <Badge className="bg-blue-100 text-blue-800">Admin</Badge>
      default:
        return <Badge variant="secondary">User</Badge>
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <AdminLayout user={adminUser}>
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Link href="/admin/users">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">User Details</h1>
            <p className="text-gray-600 mt-2">
              Informasi lengkap pengguna
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* User Information */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-medium text-lg">
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <h2 className="text-xl font-bold">{user.name}</h2>
                        <p className="text-gray-500">{user.email}</p>
                      </div>
                    </CardTitle>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getRoleBadge(user.role)}
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setShowEditModal(true)}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    {user.id !== adminUser.id && (
                      <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-medium text-gray-900 mb-3">Account Information</h3>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium">Email</p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium">Member Since</p>
                          <p className="text-sm text-gray-500">{formatDate(user.created_at)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 mb-3">Account Status</h3>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <div>
                          <p className="text-sm font-medium">Status</p>
                          <p className="text-sm text-gray-500">Active</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        <div>
                          <p className="text-sm font-medium">Role</p>
                          <p className="text-sm text-gray-500 capitalize">{user.role.replace('_', ' ')}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* User Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>
                  Aktivitas terbaru pengguna
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No recent activity found</p>
                  <p className="text-sm">Activity tracking will be implemented soon</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stats Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-5 w-5 text-blue-500" />
                      <span className="text-sm font-medium">Total Invitations</span>
                    </div>
                    <span className="font-bold">{stats.totalInvitations}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Eye className="h-5 w-5 text-green-500" />
                      <span className="text-sm font-medium">Published</span>
                    </div>
                    <span className="font-bold">{stats.publishedInvitations}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Image className="h-5 w-5 text-purple-500" />
                      <span className="text-sm font-medium">Total Files</span>
                    </div>
                    <span className="font-bold">{stats.totalFiles}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-5 w-5 text-orange-500" />
                      <span className="text-sm font-medium">Storage Used</span>
                    </div>
                    <span className="font-bold">{formatFileSize(stats.totalFileSize)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit User
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Mail className="h-4 w-4 mr-2" />
                    Send Email
                  </Button>
                  {user.id !== adminUser.id && (
                    <Button variant="outline" className="w-full justify-start text-red-600 hover:text-red-700">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete User
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Edit User Modal */}
        <EditUserModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          onUserUpdated={refreshData}
          user={user}
        />
      </div>
    </AdminLayout>
  )
}
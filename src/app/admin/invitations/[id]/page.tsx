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
  Globe,
  EyeOff,
  Users,
  Heart,
  ExternalLink
} from 'lucide-react'
import Link from 'next/link'

interface Invitation {
  id: string
  title: string
  slug: string
  is_published: boolean
  template_name: string
  created_at: string
  updated_at: string
  users: {
    id: string
    name: string
    email: string
  }
}

interface InvitationStats {
  totalGuests: number
  attendingGuests: number
  totalFiles: number
  totalFileSize: number
  totalWishes: number
}

export default function AdminInvitationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const router = useRouter()
  const [adminUser, setAdminUser] = useState<any>(null)
  const [invitation, setInvitation] = useState<Invitation | null>(null)
  const [stats, setStats] = useState<InvitationStats>({ 
    totalGuests: 0, 
    attendingGuests: 0, 
    totalFiles: 0, 
    totalFileSize: 0, 
    totalWishes: 0 
  })
  const [loading, setLoading] = useState(true)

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

        // Get invitation data
        const resolvedParams = await params
        const response = await fetch(`/api/admin/invitations/${resolvedParams.id}`)
        
        if (response.ok) {
          const data = await response.json()
          setInvitation(data.invitation)
          setStats(data.stats)
        } else if (response.status === 404) {
          router.push('/admin/invitations')
        }
      } catch (error) {
        console.error('Error fetching data:', error)
        router.push('/admin/invitations')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [params, router])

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

  if (!adminUser || !invitation) {
    return null
  }

  const getStatusBadge = (isPublished: boolean) => {
    return isPublished ? (
      <Badge className="bg-green-100 text-green-800">
        <Globe className="h-3 w-3 mr-1" />
        Published
      </Badge>
    ) : (
      <Badge variant="secondary">
        <EyeOff className="h-3 w-3 mr-1" />
        Draft
      </Badge>
    )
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

  const handleTogglePublish = async () => {
    try {
      const response = await fetch(`/api/admin/invitations/${invitation.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          is_published: !invitation.is_published
        }),
      })

      if (response.ok) {
        setInvitation({ ...invitation, is_published: !invitation.is_published })
      }
    } catch (error) {
      console.error('Error toggling publish status:', error)
    }
  }

  const handleDeleteInvitation = async () => {
    if (confirm(`Are you sure you want to delete "${invitation.title}"? This action cannot be undone.`)) {
      try {
        const response = await fetch(`/api/admin/invitations/${invitation.id}`, {
          method: 'DELETE',
        })

        if (response.ok) {
          router.push('/admin/invitations')
        }
      } catch (error) {
        console.error('Error deleting invitation:', error)
      }
    }
  }

  return (
    <AdminLayout user={adminUser}>
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Link href="/admin/invitations">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Invitation Details</h1>
            <p className="text-gray-600 mt-2">
              Informasi lengkap undangan
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Invitation Information */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                        <FileText className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold">{invitation.title}</h2>
                        <p className="text-gray-500">/{invitation.slug}</p>
                      </div>
                    </CardTitle>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getStatusBadge(invitation.is_published)}
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={handleTogglePublish}
                      className={invitation.is_published ? "text-orange-600 hover:text-orange-700" : "text-green-600 hover:text-green-700"}
                    >
                      {invitation.is_published ? (
                        <>
                          <EyeOff className="h-4 w-4 mr-2" />
                          Unpublish
                        </>
                      ) : (
                        <>
                          <Globe className="h-4 w-4 mr-2" />
                          Publish
                        </>
                      )}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-red-600 hover:text-red-700"
                      onClick={handleDeleteInvitation}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-medium text-gray-900 mb-3">Invitation Information</h3>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <FileText className="h-4 w-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium">Template</p>
                          <p className="text-sm text-gray-500">{invitation.template_name}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium">Created</p>
                          <p className="text-sm text-gray-500">{formatDate(invitation.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium">Last Updated</p>
                          <p className="text-sm text-gray-500">{formatDate(invitation.updated_at)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 mb-3">Owner Information</h3>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium">Owner</p>
                          <p className="text-sm text-gray-500">{invitation.users.name}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium">Email</p>
                          <p className="text-sm text-gray-500">{invitation.users.email}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>
                  Aksi cepat untuk undangan ini
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Button variant="outline" className="w-full justify-start">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View Live Invitation
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Users className="h-4 w-4 mr-2" />
                    Manage Guests
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Heart className="h-4 w-4 mr-2" />
                    View Wishes
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Image className="h-4 w-4 mr-2" />
                    Manage Files
                  </Button>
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
                      <Users className="h-5 w-5 text-blue-500" />
                      <span className="text-sm font-medium">Total Guests</span>
                    </div>
                    <span className="font-bold">{stats.totalGuests}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Users className="h-5 w-5 text-green-500" />
                      <span className="text-sm font-medium">Attending</span>
                    </div>
                    <span className="font-bold">{stats.attendingGuests}</span>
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
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Heart className="h-5 w-5 text-red-500" />
                      <span className="text-sm font-medium">Wishes</span>
                    </div>
                    <span className="font-bold">{stats.totalWishes}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Template Info */}
            <Card>
              <CardHeader>
                <CardTitle>Template Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium">Template Name</p>
                    <p className="text-sm text-gray-500">{invitation.template_name}</p>
                  </div>
                  <Button variant="outline" className="w-full">
                    <Eye className="h-4 w-4 mr-2" />
                    Preview Template
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import AdminLayout from '@/components/layout/AdminLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  FileText, 
  Search, 
  Filter, 
  Plus, 
  Edit, 
  Trash2, 
  Eye,
  ChevronLeft,
  ChevronRight,
  Globe,
  EyeOff,
  Users,
  Heart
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
  total: number
  published: number
  draft: number
  templateCounts: { [key: string]: number }
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export default function AdminInvitationsPage() {
  const router = useRouter()
  const [adminUser, setAdminUser] = useState<any>(null)
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [stats, setStats] = useState<InvitationStats>({ total: 0, published: 0, draft: 0, templateCounts: {} })
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 0 })
  const [templates, setTemplates] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  
  // Filter states
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [userId, setUserId] = useState('all')
  const [templateName, setTemplateName] = useState('all')
  const [sortBy, setSortBy] = useState('created_at')
  const [sortOrder, setSortOrder] = useState('desc')

  // Fetch admin user and invitations data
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

        // Get invitations data
        const searchParams = new URLSearchParams({
          page: page.toString(),
          limit: '10',
          ...(search && { search }),
          ...(status && status !== 'all' && { status }),
          ...(userId && userId !== 'all' && { userId }),
          ...(templateName && templateName !== 'all' && { templateName }),
          sortBy,
          sortOrder
        })

        const response = await fetch(`/api/admin/invitations?${searchParams}`)
        if (response.ok) {
          const data = await response.json()
          setInvitations(data.invitations || [])
          setStats(data.stats || { total: 0, published: 0, draft: 0, templateCounts: {} })
          setPagination(data.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 })
          setTemplates(data.templates || [])
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [page, search, status, userId, templateName, sortBy, sortOrder, router])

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
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleTogglePublish = async (invitation: Invitation) => {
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
        // Refresh data
        setPage(1)
      }
    } catch (error) {
      console.error('Error toggling publish status:', error)
    }
  }

  const handleDeleteInvitation = async (invitation: Invitation) => {
    if (confirm(`Are you sure you want to delete "${invitation.title}"? This action cannot be undone.`)) {
      try {
        const response = await fetch(`/api/admin/invitations/${invitation.id}`, {
          method: 'DELETE',
        })

        if (response.ok) {
          // Refresh data
          setPage(1)
        }
      } catch (error) {
        console.error('Error deleting invitation:', error)
      }
    }
  }

  return (
    <AdminLayout user={adminUser}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Invitation Management</h1>
            <p className="text-gray-600 mt-2">
              Kelola undangan dan publikasi
            </p>
          </div>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Tambah Undangan
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Invitations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Published</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.published}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Draft</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">{stats.draft}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Templates Used</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Object.keys(stats.templateCounts).length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Filter className="h-5 w-5" />
              <span>Filters</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search invitations..."
                    value={search}
                    className="pl-10"
                    onChange={(e) => {
                      setSearch(e.target.value)
                      setPage(1)
                    }}
                  />
                </div>
              </div>
              
              <Select value={status} onValueChange={(value) => {
                setStatus(value)
                setPage(1)
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                </SelectContent>
              </Select>

              <Select value={templateName} onValueChange={(value) => {
                setTemplateName(value)
                setPage(1)
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="All Templates" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Templates</SelectItem>
                  {templates.map((template) => (
                    <SelectItem key={template} value={template}>
                      {template}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={(value) => {
                setSortBy(value)
                setPage(1)
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="created_at">Created Date</SelectItem>
                  <SelectItem value="title">Title</SelectItem>
                  <SelectItem value="template_name">Template</SelectItem>
                  <SelectItem value="is_published">Status</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Invitations Table */}
        <Card>
          <CardHeader>
            <CardTitle>Invitations List</CardTitle>
            <CardDescription>
              {pagination.total} invitations found
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Invitation</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Owner</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Template</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Created</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invitations.map((invitation) => (
                    <tr key={invitation.id} className="border-b hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-medium text-gray-900">{invitation.title}</p>
                          <p className="text-sm text-gray-500">/{invitation.slug}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-medium text-gray-900">{invitation.users.name}</p>
                          <p className="text-sm text-gray-500">{invitation.users.email}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant="outline">{invitation.template_name}</Badge>
                      </td>
                      <td className="py-4 px-4">
                        {getStatusBadge(invitation.is_published)}
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-500">
                          {formatDate(invitation.created_at)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          <Link href={`/admin/invitations/${invitation.id}`}>
                            <Button variant="ghost" size="sm" title="View Details">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            title={invitation.is_published ? "Unpublish" : "Publish"}
                            onClick={() => handleTogglePublish(invitation)}
                            className={invitation.is_published ? "text-orange-600 hover:text-orange-700" : "text-green-600 hover:text-green-700"}
                          >
                            {invitation.is_published ? <EyeOff className="h-4 w-4" /> : <Globe className="h-4 w-4" />}
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            title="Delete Invitation"
                            onClick={() => handleDeleteInvitation(invitation)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <div className="text-sm text-gray-500">
                  Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} results
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page <= 1}
                    onClick={() => setPage(pagination.page - 1)}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <span className="text-sm text-gray-500">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => setPage(pagination.page + 1)}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
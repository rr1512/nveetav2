'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { ArrowLeft, Plus, Edit2, Trash2, Users, Mail, Phone, Calendar, CheckCircle, XCircle, Clock, Search, Filter, Download, Upload } from 'lucide-react'
import Link from 'next/link'

interface Guest {
  id: number
  invitation_id: string
  guest_name: string
  guest_address?: string
  guest_phone?: string
  guest_category: string
  attendance_status?: 'confirmed' | 'declined' | 'pending'
  number_of_guests?: number
  rsvp_responded_at?: string
  notes?: string
  created_at: string
  updated_at: string
  guest_slug?: string // Unique slug for invitation link
}

<<<<<<< HEAD
interface Wish {
  id: number
  invitation_id: string
  guest_name: string
  message: string
  created_at: string
  updated_at: string
}

=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
interface Invitation {
  id: string
  title: string
  slug: string
}

interface GuestsManagementPageProps {
  invitation: Invitation
}

export default function GuestsManagementPage({ invitation }: GuestsManagementPageProps) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')

  const [guests, setGuests] = useState<Guest[]>([])
  const [filteredGuests, setFilteredGuests] = useState<Guest[]>([])
<<<<<<< HEAD
  const [wishes, setWishes] = useState<Wish[]>([])
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null)

  // Form state - simplified
  const [formData, setFormData] = useState({
    guest_name: '',
    guest_address: '',
    guest_phone: '',
    guest_category: 'general',
    number_of_guests: 1,
    notes: ''
  })

  // Load guests data
  useEffect(() => {
    loadGuests()
<<<<<<< HEAD
    loadWishes()
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
  }, [invitation.id])

  // Filter guests
  useEffect(() => {
    let filtered = guests

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(guest =>
        guest.guest_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  
        guest.guest_phone?.includes(searchTerm)
      )
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(guest => guest.guest_category === categoryFilter)
    }

    // Status filter
    if (statusFilter !== 'all') {
      if (statusFilter === 'rsvp_pending') {
        filtered = filtered.filter(guest => !guest.attendance_status)
      } else if (statusFilter === 'rsvp_confirmed') {
        filtered = filtered.filter(guest => guest.attendance_status === 'confirmed')
      } else if (statusFilter === 'rsvp_declined') {
        filtered = filtered.filter(guest => guest.attendance_status === 'declined')
      }
    }

    setFilteredGuests(filtered)
  }, [guests, searchTerm, categoryFilter, statusFilter])

  const loadGuests = async () => {
    try {
      const response = await fetch(`/api/guests?invitationId=${invitation.id}`)
      const data = await response.json()

      if (response.ok) {
        setGuests(data.guests || [])
      }
    } catch (error) {
      console.error('Error loading guests:', error)
    } finally {
      setLoading(false)
    }
  }

<<<<<<< HEAD
  const loadWishes = async () => {
    try {
      const response = await fetch(`/api/wishes/${invitation.id}`)
      const data = await response.json()

      if (response.ok) {
        setWishes(data.wishes || [])
      }
    } catch (error) {
      console.error('Error loading wishes:', error)
    }
  }

=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
  const resetForm = () => {
    setFormData({
      guest_name: '',
      guest_address: '',
      guest_phone: '',
      guest_category: 'general',
      number_of_guests: 1,
      notes: ''
    })
    setEditingGuest(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const url = editingGuest
        ? `/api/guests/${editingGuest.id}`
        : '/api/guests'

      const method = editingGuest ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          invitation_id: invitation.id,
          // Auto-generate guest_slug from name (lowercase, replace spaces with hyphens)
          guest_slug: formData.guest_name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
          notes: formData.notes || ''
        })
      })

      const data = await response.json()

      if (response.ok) {
        await loadGuests()
        setShowForm(false)
        resetForm()
      } else {
        alert(`Error: ${data.error}`)
      }
    } catch (error) {
      console.error('Error saving guest:', error)
      alert('Failed to save guest')
    }
  }

  const handleEdit = (guest: Guest) => {
    setFormData({
      guest_name: guest.guest_name,
      guest_address: guest.guest_address || '',
      guest_phone: guest.guest_phone || '',
      guest_category: guest.guest_category,
      number_of_guests: guest.number_of_guests || 1,
      notes: guest.notes || ''
    })
    setEditingGuest(guest)
    setShowForm(true)
  }

  const handleDelete = async (guestId: number) => {
    if (!confirm('Are you sure you want to delete this guest?')) return

    try {
      const response = await fetch(`/api/guests/${guestId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        await loadGuests()
      } else {
        alert('Failed to delete guest')
      }
    } catch (error) {
      console.error('Error deleting guest:', error)
      alert('Failed to delete guest')
    }
  }

  const getStatusBadge = (attendance?: string) => {
    if (!attendance) {
      return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Belum RSVP</Badge>
    }

    switch (attendance) {
      case 'confirmed':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Hadir</Badge>
      case 'declined':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" />Tidak Hadir</Badge>
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1" />Memikirkan</Badge>
      default:
        return <Badge variant="secondary">{attendance}</Badge>
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'keluarga': return 'bg-purple-100 text-purple-800'
      case 'teman': return 'bg-blue-100 text-blue-800'
      case 'kerja': return 'bg-gray-100 text-gray-800'
      default: return 'bg-green-100 text-green-800'
    }
  }

  const getStats = () => {
    const total = guests.length
    const responded = guests.filter(g => g.attendance_status).length
    const confirmed = guests.filter(g => g.attendance_status === 'confirmed').length
    const declined = guests.filter(g => g.attendance_status === 'declined').length
    const pendingRSVP = guests.filter(g => g.attendance_status === 'pending').length
    const noRSVP = guests.filter(g => !g.attendance_status).length

    return { total, responded, confirmed, declined, pendingRSVP, noRSVP }
  }

  const stats = getStats()

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat data tamu...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href={`/invitations/${invitation.id}/manage`}>
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Kembali
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Manajemen Tamu</h1>
                <p className="text-gray-600">{invitation.title}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" size="sm">
                <Upload className="h-4 w-4 mr-2" />
                Import
              </Button>
              <Button onClick={() => setShowForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Tambah Tamu
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <Tabs defaultValue="guests" className="w-full">
<<<<<<< HEAD
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="guests">Daftar Tamu ({filteredGuests.length})</TabsTrigger>
            <TabsTrigger value="rsvp">RSVP Management</TabsTrigger>
            <TabsTrigger value="wishes">Ucapan ({wishes.length})</TabsTrigger>
=======
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="guests">Daftar Tamu ({filteredGuests.length})</TabsTrigger>
            <TabsTrigger value="rsvp">RSVP Management</TabsTrigger>
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
            <TabsTrigger value="analytics">Analitik & Statistik</TabsTrigger>
          </TabsList>

          <TabsContent value="guests" className="space-y-6">
            {/* Filters */}
            <Card>
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Cari nama, email, atau telepon..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Semua Kategori" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Kategori</SelectItem>
                      <SelectItem value="keluarga">Keluarga</SelectItem>
                      <SelectItem value="teman">Teman</SelectItem>
                      <SelectItem value="kerja">Kerja</SelectItem>
                      <SelectItem value="general">Umum</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Semua Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Status</SelectItem>
                      <SelectItem value="rsvp_pending">Belum RSVP</SelectItem>
                      <SelectItem value="rsvp_confirmed">Akan Hadir</SelectItem>
                      <SelectItem value="rsvp_declined">Tidak Bisa Hadir</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchTerm('')
                      setCategoryFilter('all')
                      setStatusFilter('all')
                    }}
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    Reset Filter
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Guest Table */}
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="text-left p-4 font-medium text-gray-900">Nama Tamu</th>
                        <th className="text-left p-4 font-medium text-gray-900">Kategori</th>
                        <th className="text-left p-4 font-medium text-gray-900">Status RSVP</th>
                        <th className="text-center p-4 font-medium text-gray-900">Jumlah</th>
                        <th className="text-left p-4 font-medium text-gray-900">Kontak</th>
                        <th className="text-left p-4 font-medium text-gray-900">Alamat</th>
                        <th className="text-left p-4 font-medium text-gray-900">Catatan</th>
                        <th className="text-left p-4 font-medium text-gray-900">Link Undangan</th>
                        <th className="text-center p-4 font-medium text-gray-900 w-24">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredGuests.map((guest) => (
                        <tr key={guest.id} className="border-b hover:bg-gray-50">
                          <td className="p-4">
                            <div>
                              <div className="font-medium text-gray-900">{guest.guest_name}</div>
                              {guest.rsvp_responded_at && (
                                <div className="text-xs text-gray-500 mt-1">
                                  RSVP: {new Date(guest.rsvp_responded_at).toLocaleDateString('id-ID')}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge className={getCategoryColor(guest.guest_category)}>
                              {guest.guest_category}
                            </Badge>
                          </td>
                          <td className="p-4">
                            {getStatusBadge(guest.attendance_status)}
                          </td>
                          <td className="p-4 text-center">
                            {guest.number_of_guests ? (
                              <div className="text-sm font-medium text-gray-900">{guest.number_of_guests}</div>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                          <td className="p-4">
                            {guest.guest_phone ? (
                              <div className="text-sm text-gray-600">{guest.guest_phone}</div>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                          <td className="p-4">
                            {guest.guest_address ? (
                              <div className="text-sm text-gray-600 max-w-xs truncate" title={guest.guest_address}>
                                {guest.guest_address}
                              </div>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                          <td className="p-4">
                            {guest.notes ? (
                              <div className="text-sm text-gray-600 max-w-xs truncate" title={guest.notes}>
                                {guest.notes}
                              </div>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                          <td className="p-4">
                            {guest.guest_slug ? (
                              <div className="text-xs font-mono text-blue-600 bg-blue-50 px-2 py-1 rounded truncate max-w-xs" title={`${baseUrl}/${invitation.slug}/${guest.guest_slug}`}>
                                {baseUrl}/{invitation.slug}/{guest.guest_slug}
                              </div>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                          <td className="p-4">
                            <div className="flex justify-center gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(guest)}
                                className="h-8 w-8 p-0"
                                title="Edit"
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(guest.id)}
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                                title="Hapus"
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
              </CardContent>
            </Card>

            {filteredGuests.length === 0 && (
              <div className="text-center py-16">
                <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Belum ada tamu</h3>
                <p className="text-gray-500 mb-6">
                  {guests.length === 0
                    ? "Mulai tambahkan tamu pertama untuk undangan Anda"
                    : "Tidak ada tamu yang sesuai dengan filter"
                  }
                </p>
                <Button onClick={() => setShowForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Tambah Tamu Pertama
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="rsvp" className="space-y-6">
            {/* RSVP Management Section */}
            <Card>
              <CardHeader>
                <CardTitle>Manajemen RSVP</CardTitle>
                <CardDescription>
                  Pantau dan kelola semua respons RSVP dari tamu undangan
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* RSVP Summary Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <div className="flex items-center">
                        <Users className="h-8 w-8 text-blue-600" />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-blue-600">Total Tamu</p>
                          <p className="text-2xl font-bold text-blue-900">{stats.total}</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <div className="flex items-center">
                        <CheckCircle className="h-8 w-8 text-green-600" />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-green-600">Sudah RSVP</p>
                          <p className="text-2xl font-bold text-green-900">{stats.responded}</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                      <div className="flex items-center">
                        <CheckCircle className="h-8 w-8 text-purple-600" />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-purple-600">Akan Hadir</p>
                          <p className="text-2xl font-bold text-purple-900">{stats.confirmed}</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                      <div className="flex items-center">
                        <XCircle className="h-8 w-8 text-red-600" />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-red-600">Belum RSVP</p>
                          <p className="text-2xl font-bold text-red-900">{stats.noRSVP}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RSVP Details Table */}
                  <div className="border rounded-lg">
                    <div className="px-4 py-3 border-b bg-gray-50">
                      <h3 className="text-lg font-medium text-gray-900">Detail RSVP</h3>
                      <p className="text-sm text-gray-500">Daftar tamu yang sudah memberikan respons</p>
                    </div>
                    <div className="divide-y">
                      {guests.filter(g => g.attendance_status).length === 0 ? (
                        <div className="px-4 py-8 text-center text-gray-500">
                          <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <p>Belum ada tamu yang memberikan respons RSVP</p>
                        </div>
                      ) : (
                        guests
                          .filter(g => g.attendance_status)
                          .sort((a, b) => new Date(b.rsvp_responded_at || 0).getTime() - new Date(a.rsvp_responded_at || 0).getTime())
                          .map((guest) => (
                            <div key={guest.id} className="px-4 py-3 hover:bg-gray-50">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  <div className="flex-shrink-0">
                                    {getStatusBadge(guest.attendance_status)}
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-900">{guest.guest_name}</p>
                                    <p className="text-sm text-gray-500">
                                      {guest.rsvp_responded_at ? (
                                        `RSVP pada ${new Date(guest.rsvp_responded_at).toLocaleDateString('id-ID')} • ${guest.number_of_guests || 0} orang`
                                      ) : (
                                        `${guest.number_of_guests || 0} orang`
                                      )}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                  {guest.attendance_status === 'confirmed' && (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                      Hadir
                                    </span>
                                  )}
                                  {guest.attendance_status === 'declined' && (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                      Tidak Hadir
                                    </span>
                                  )}
                                  {guest.attendance_status === 'pending' && (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                      Memikirkan
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-blue-600">{stats.total}</div>
                  <p className="text-sm text-muted-foreground">Total Tamu</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-green-600">{stats.responded}</div>
                  <p className="text-sm text-muted-foreground">Sudah RSVP</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stats.total > 0 ? Math.round((stats.responded / stats.total) * 100) : 0}% dari total
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-red-600">{stats.noRSVP}</div>
                  <p className="text-sm text-muted-foreground">Belum RSVP</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stats.total > 0 ? Math.round((stats.noRSVP / stats.total) * 100) : 0}% belum merespons
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-indigo-600">{stats.confirmed}</div>
                  <p className="text-sm text-muted-foreground">Akan Hadir</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stats.responded > 0 ? Math.round((stats.confirmed / stats.responded) * 100) : 0}% konfirmasi
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-orange-600">{stats.pendingRSVP}</div>
                  <p className="text-sm text-muted-foreground">Memikirkan</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stats.responded > 0 ? Math.round((stats.pendingRSVP / stats.responded) * 100) : 0}% belum memutuskan
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Category Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Breakdown by Kategori</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['keluarga', 'teman', 'kerja', 'general'].map(category => {
                    const categoryGuests = guests.filter(g => g.guest_category === category)
                    const categoryConfirmed = categoryGuests.filter(g => g.attendance_status === 'confirmed').length
                    const categoryResponded = categoryGuests.filter(g => g.attendance_status).length

                    if (categoryGuests.length === 0) return null

                    return (
                      <div key={category} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium capitalize">{category}</span>
                            <span className="text-sm text-gray-500">
                              {categoryGuests.length} tamu
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                              <span className="text-gray-500">Sudah RSVP:</span>
                              <span className="ml-1 font-medium">{categoryResponded}</span>
                              <span className="text-gray-500 ml-1">
                                ({categoryGuests.length > 0 ? Math.round((categoryResponded / categoryGuests.length) * 100) : 0}%)
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">Akan Hadir:</span>
                              <span className="ml-1 font-medium text-green-600">
                                {categoryConfirmed}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">Konfirmasi:</span>
                              <span className="ml-1 font-medium text-blue-600">
                                {categoryResponded > 0 ? Math.round((categoryConfirmed / categoryResponded) * 100) : 0}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Response Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Timeline Response</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {guests
                    .filter(g => g.rsvp_responded_at)
                    .sort((a, b) => new Date(b.rsvp_responded_at!).getTime() - new Date(a.rsvp_responded_at!).getTime())
                    .slice(0, 10)
                    .map((guest) => (
                      <div key={guest.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${
                            guest.attendance_status === 'confirmed' ? 'bg-green-500' :
                            guest.attendance_status === 'declined' ? 'bg-red-500' : 'bg-yellow-500'
                          }`} />
                          <div>
                            <span className="font-medium">{guest.guest_name}</span>
                            <span className="text-sm text-gray-500 ml-2">
                              {new Date(guest.rsvp_responded_at!).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                        </div>
                        <Badge variant={
                          guest.attendance_status === 'confirmed' ? 'default' :
                          guest.attendance_status === 'declined' ? 'destructive' : 'secondary'
                        }>
                          {guest.attendance_status === 'confirmed' ? 'Hadir' :
                           guest.attendance_status === 'declined' ? 'Tidak Hadir' : 'Memikirkan'}
                        </Badge>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
<<<<<<< HEAD

          <TabsContent value="wishes" className="space-y-6">
            {/* Wishes Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Ucapan dari Tamu</CardTitle>
                <CardDescription>
                  Kumpulan ucapan dan doa dari tamu undangan
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <div className="flex items-center">
                      <Users className="h-8 w-8 text-blue-600" />
                      <div className="ml-3">
                        <p className="text-sm font-medium text-blue-600">Total Ucapan</p>
                        <p className="text-2xl font-bold text-blue-900">{wishes.length}</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <div className="flex items-center">
                      <Calendar className="h-8 w-8 text-green-600" />
                      <div className="ml-3">
                        <p className="text-sm font-medium text-green-600">Hari Ini</p>
                        <p className="text-2xl font-bold text-green-900">
                          {wishes.filter(w => {
                            const today = new Date().toDateString()
                            const wishDate = new Date(w.created_at).toDateString()
                            return today === wishDate
                          }).length}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                    <div className="flex items-center">
                      <Mail className="h-8 w-8 text-purple-600" />
                      <div className="ml-3">
                        <p className="text-sm font-medium text-purple-600">Minggu Ini</p>
                        <p className="text-2xl font-bold text-purple-900">
                          {wishes.filter(w => {
                            const weekAgo = new Date()
                            weekAgo.setDate(weekAgo.getDate() - 7)
                            return new Date(w.created_at) >= weekAgo
                          }).length}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Wishes Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishes.length === 0 ? (
                <div className="col-span-full text-center py-16">
                  <Mail className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Belum ada ucapan</h3>
                  <p className="text-gray-500">
                    Ucapan dari tamu akan muncul di sini setelah mereka mengirimkan doa dan harapan
                  </p>
                </div>
              ) : (
                wishes
                  .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                  .map((wish) => (
                    <Card key={wish.id} className="hover:shadow-lg transition-shadow duration-200">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                              {wish.guest_name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <CardTitle className="text-lg">{wish.guest_name}</CardTitle>
                              <CardDescription className="text-sm">
                                {new Date(wish.created_at).toLocaleDateString('id-ID', {
                                  weekday: 'long',
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </CardDescription>
                            </div>
                          </div>
                          {wish.updated_at !== wish.created_at && (
                            <Badge variant="secondary" className="text-xs">
                              diedit
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <blockquote className="text-gray-700 italic leading-relaxed">
                          "{wish.message}"
                        </blockquote>
                      </CardContent>
                    </Card>
                  ))
              )}
            </div>
          </TabsContent>
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
        </Tabs>
      </div>

      {/* Guest Form Modal */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingGuest ? 'Edit Tamu' : 'Tambah Tamu Baru'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="guest_name">Nama Tamu Undangan *</Label>
                <Input
                  id="guest_name"
                  value={formData.guest_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, guest_name: e.target.value }))}
                  placeholder="Masukkan nama tamu undangan"
                  required
                />
                {formData.guest_name && (
                  <div className="text-xs text-gray-500 mt-1">
                    Link undangan akan menjadi: <code className="bg-gray-100 px-1 rounded truncate block" title={`${baseUrl}/${invitation.slug}/${formData.guest_name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}`}>
                      {baseUrl}/{invitation.slug}/{formData.guest_name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}
                    </code>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="guest_address">Alamat</Label>
                <Textarea
                  id="guest_address"
                  value={formData.guest_address}
                  onChange={(e) => setFormData(prev => ({ ...prev, guest_address: e.target.value }))}
                  placeholder="Alamat lengkap tamu"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="guest_phone">No. Telepon</Label>
                <Input
                  id="guest_phone"
                  value={formData.guest_phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, guest_phone: e.target.value }))}
                  placeholder="+62xxxxxxxxxx"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="number_of_guests">Jumlah Tamu</Label>
                <Input
                  id="number_of_guests"
                  type="number"
                  min="1"
                  value={formData.number_of_guests}
                  onChange={(e) => setFormData(prev => ({ ...prev, number_of_guests: parseInt(e.target.value) || 1 }))}
                  placeholder="1"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="guest_category">Kategori</Label>
                <Select
                  value={formData.guest_category}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, guest_category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="keluarga">👨‍👩‍👧‍👦 Keluarga</SelectItem>
                    <SelectItem value="teman">👥 Teman</SelectItem>
                    <SelectItem value="kerja">💼 Kerja</SelectItem>
                    <SelectItem value="general">🎯 Umum</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="notes">Catatan</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Catatan tambahan untuk tamu ini (opsional)"
                  rows={2}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setShowForm(false); resetForm(); }}>
                Batal
              </Button>
              <Button type="submit">
                {editingGuest ? 'Update' : 'Tambah'} Tamu
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
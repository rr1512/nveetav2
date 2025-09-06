import { getCurrentUser } from '@/lib/auth'
import { MainLayout } from '@/components/layout/MainLayout'
import { getUserInvitations } from '@/lib/invitations'
import { redirect } from 'next/navigation'
import { createPageTitle } from '@/lib/site-config'
import { Metadata } from 'next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Eye, Edit, Trash2, Plus, ExternalLink } from 'lucide-react'
import Link from 'next/link'
import { CopyButton } from '@/components/CopyButton'

export const metadata: Metadata = {
  title: createPageTitle('Kelola Undangan'),
}

export default async function InvitationsPage() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/login')
  }
  
  const invitations = await getUserInvitations(user.id)

  return (
    <MainLayout user={user}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Kelola Undangan</h1>
            <p className="text-gray-600 mt-2">Buat dan kelola undangan digital Anda</p>
          </div>
          <Link href="/invitations/create">
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Buat Undangan Baru
            </Button>
          </Link>
        </div>
        
        {invitations.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="text-center">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Belum ada undangan
                </h3>
                <p className="text-gray-600 mb-4">
                  Mulai buat undangan digital pertama Anda
                </p>
                <Link href="/invitations/create">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Buat Undangan Pertama
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {invitations.map((invitation) => (
              <Card key={invitation.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg truncate">{invitation.title}</CardTitle>
                    <Badge variant={invitation.is_published ? "default" : "secondary"}>
                      {invitation.is_published ? "Aktif" : "Draft"}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 capitalize">
                    Template: {invitation.template_name.replace('-', ' ')}
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Eye className="h-4 w-4" />
                      {invitation.views_count} views
                    </div>

                    <div className="text-sm text-gray-500 mb-2">
                      Dibuat: {new Date(invitation.created_at).toLocaleDateString('id-ID')}
                    </div>

                    {invitation.is_published && (
                      <div className="mb-3">
                        <div className="text-xs text-gray-500 mb-1">Link Publik:</div>
                        <div className="flex items-center gap-2">
                          <code className="text-xs bg-gray-100 px-2 py-1 rounded flex-1">
                            {(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000')}/{invitation.slug}
                          </code>
                          <CopyButton slug={invitation.slug} />
                        </div>
                      </div>
                    )}
                    
                    <div className="flex gap-2 pt-2">
                      {invitation.is_published && (
                        <Link href={`/${invitation.slug}`} target="_blank">
                          <Button variant="outline" size="sm" className="flex-1">
                            <Eye className="h-4 w-4 mr-1" />
                            Lihat
                          </Button>
                        </Link>
                      )}
                      <Link href={`/invitations/${invitation.id}/manage`}>
                        <Button variant="outline" size="sm" className="flex-1">
                          <Edit className="h-4 w-4 mr-1" />
                          Manage
                        </Button>
                      </Link>
                      <Button variant="destructive" size="sm" className="px-3">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  )
}
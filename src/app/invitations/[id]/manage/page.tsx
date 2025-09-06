import { getCurrentUser } from '@/lib/auth'
import { getInvitationById } from '@/lib/invitations'
import { getTemplate } from '@/lib/templates'
import { redirect, notFound } from 'next/navigation'
import ManageInvitationClient from './ManageInvitationClient'
import { createPageTitle } from '@/lib/site-config'
<<<<<<< HEAD
import { MainLayout } from '@/components/layout/MainLayout'
=======
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
import type { Metadata } from 'next'

interface PageProps {
  params: Promise<{ id: string }>
}

export const metadata: Metadata = {
  title: createPageTitle('Kelola Undangan'),
}

export default async function ManageInvitationPage({ params }: PageProps) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const { id } = await params
  const invitation = await getInvitationById(id, user.id)

  if (!invitation) {
    notFound()
  }

  const template = getTemplate(invitation.template_name)

  if (!template) {
    notFound()
  }

  return (
<<<<<<< HEAD
    <MainLayout user={user}>
      <ManageInvitationClient
        user={user}
        invitation={invitation}
        template={{ config: template.config }}
      />
    </MainLayout>
=======
    <ManageInvitationClient
      user={user}
      invitation={invitation}
      template={{ config: template.config }}
    />
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
  )
}
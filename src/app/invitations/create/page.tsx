import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { CreateInvitationClient } from './CreateInvitationClient'
import { createPageTitle } from '@/lib/site-config'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: createPageTitle('Buat Undangan'),
}

export default async function CreateInvitationPage() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/login')
  }

  return <CreateInvitationClient user={user} />
}
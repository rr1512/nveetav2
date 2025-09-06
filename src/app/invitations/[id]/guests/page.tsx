import { redirect } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase-admin'
import GuestsManagementPage from './GuestsManagementPage'

interface PageProps {
  params: Promise<{
    id: string
  }>
}

interface Invitation {
  id: string
  title: string
  slug: string
}

export default async function GuestsPage({ params }: PageProps) {
  // Verify invitation exists (middleware already handles auth)
  const { id } = await params
  const { data: invitation } = await supabaseAdmin
    .from('invitations')
    .select('id, title, slug')
    .eq('id', id)
    .single()

  if (!invitation) {
    redirect('/dashboard')
  }

  const invitationObj: Invitation = {
    id: invitation.id,
    title: invitation.title,
    slug: invitation.slug
  }

  return <GuestsManagementPage invitation={invitationObj} />
}
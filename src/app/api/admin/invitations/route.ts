import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { supabaseAdmin } from '@/lib/supabase-admin'

// GET /api/admin/invitations - Get all invitations with pagination and search
export async function GET(request: NextRequest) {
  try {
    await requireAdmin()

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const userId = searchParams.get('userId') || ''
    const templateName = searchParams.get('templateName') || ''
    const sortBy = searchParams.get('sortBy') || 'created_at'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    const offset = (page - 1) * limit

    // Build query with user information
    let query = supabaseAdmin
      .from('invitations')
      .select(`
        id,
        title,
        slug,
        is_published,
        template_name,
        created_at,
        updated_at,
        users!inner(
          id,
          name,
          email
        )
      `, { count: 'exact' })

    // Add search filter
    if (search) {
      query = query.or(`title.ilike.%${search}%,slug.ilike.%${search}%`)
    }

    // Add status filter
    if (status) {
      if (status === 'published') {
        query = query.eq('is_published', true)
      } else if (status === 'draft') {
        query = query.eq('is_published', false)
      }
    }

    // Add user filter
    if (userId) {
      query = query.eq('user_id', userId)
    }

    // Add template filter
    if (templateName) {
      query = query.eq('template_name', templateName)
    }

    // Add sorting
    query = query.order(sortBy, { ascending: sortOrder === 'asc' })

    // Add pagination
    query = query.range(offset, offset + limit - 1)

    const { data: invitations, error, count } = await query

    if (error) {
      console.error('Error fetching invitations:', error)
      return NextResponse.json({ error: 'Failed to fetch invitations' }, { status: 500 })
    }

    // Get invitation statistics
    const { data: stats } = await supabaseAdmin
      .from('invitations')
      .select('is_published, template_name')
      .then(({ data }) => {
        const total = data?.length || 0
        const published = data?.filter(i => i.is_published).length || 0
        const draft = data?.filter(i => !i.is_published).length || 0
        
        // Count by template
        const templateCounts: { [key: string]: number } = {}
        data?.forEach(invitation => {
          const template = invitation.template_name || 'Unknown'
          templateCounts[template] = (templateCounts[template] || 0) + 1
        })

        return { 
          data: { 
            total, 
            published, 
            draft,
            templateCounts
          } 
        }
      })

    // Get unique templates for filter
    const { data: templates } = await supabaseAdmin
      .from('invitations')
      .select('template_name')
      .not('template_name', 'is', null)
      .then(({ data }) => {
        const uniqueTemplates = [...new Set(data?.map(i => i.template_name) || [])]
        return { data: uniqueTemplates }
      })

    return NextResponse.json({
      invitations: invitations || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      },
      stats: stats || { total: 0, published: 0, draft: 0, templateCounts: {} },
      templates: templates || []
    })
  } catch (error) {
    console.error('Error in GET /api/admin/invitations:', error)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}
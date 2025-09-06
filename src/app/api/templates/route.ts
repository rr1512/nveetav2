<<<<<<< HEAD
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

// GET /api/templates - Get active templates for users
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category') || ''
    const search = searchParams.get('search') || ''
    const featured = searchParams.get('featured') || ''
    const limit = parseInt(searchParams.get('limit') || '50')

    // Build query for active templates only
    let query = supabaseAdmin
      .from('templates')
      .select('*')
      .eq('is_active', true)

    // Add search filter
    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
    }

    // Add category filter
    if (category && category !== 'all') {
      query = query.eq('category', category)
    }

    // Add featured filter
    if (featured === 'true') {
      query = query.eq('status->>is_featured', 'true')
    }

    // Sort by featured, then new, then sort_order, then name
    query = query.order('sort_order', { ascending: true })
               .order('name', { ascending: true })

    // Add limit
    query = query.limit(limit)

    const { data: templates, error } = await query

    if (error) {
      console.error('Error fetching templates:', error)
      return NextResponse.json({ error: 'Failed to fetch templates' }, { status: 500 })
    }

    // Sort templates to prioritize featured and new ones
    const sortedTemplates = templates?.sort((a, b) => {
      // Featured templates first
      if (a.status?.is_featured && !b.status?.is_featured) return -1
      if (!a.status?.is_featured && b.status?.is_featured) return 1
      
      // Then new templates
      if (a.status?.is_new && !b.status?.is_new) return -1
      if (!a.status?.is_new && b.status?.is_new) return 1
      
      // Then by sort_order
      if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order
      
      // Finally by name
      return a.name.localeCompare(b.name)
    }) || []

    // Get categories for filter
    const categories = [...new Set(templates?.map(t => t.category) || [])]

    // Get template statistics
    const stats = {
      total: templates?.length || 0,
      premium: templates?.filter(t => t.status?.is_premium === true).length || 0,
      free: templates?.filter(t => t.status?.is_premium === false).length || 0,
      featured: templates?.filter(t => t.status?.is_featured === true).length || 0,
      new: templates?.filter(t => t.status?.is_new === true).length || 0,
      trending: templates?.filter(t => t.status?.is_trending === true).length || 0,
    }

    return NextResponse.json({
      templates: sortedTemplates,
      categories,
      stats
    })

  } catch (error) {
    console.error('Error in GET /api/templates:', error)
=======
import { NextResponse } from 'next/server'
import { getAvailableTemplates } from '@/lib/templates'

// GET /api/templates - Get all available templates
export async function GET() {
  try {
    const templates = getAvailableTemplates()
    
    // Return only config data (without HTML content for listing)
    const templateList = templates.map(template => ({
      id: template.id,
      name: template.config.name,
      description: template.config.description,
      thumbnail: template.config.thumbnail,
      category: template.config.category,
      fields: template.config.fields
    }))
    
    return NextResponse.json({ templates: templateList })
  } catch (error) {
    console.error('Error fetching templates:', error)
>>>>>>> 44c2095488ff656f004f1436d0de0d84a4348257
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
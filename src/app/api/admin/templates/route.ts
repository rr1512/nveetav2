/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { readFile, readdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

// GET /api/admin/templates - Get all templates
export async function GET(request: NextRequest) {
  try {
    await requireAdmin()

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''
    const status = searchParams.get('status') || ''
    const sortBy = searchParams.get('sortBy') || 'created_at'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    const offset = (page - 1) * limit

    // Build query
    let query = supabaseAdmin
      .from('templates')
      .select('*', { count: 'exact' })

    // Add search filter
    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
    }

    // Add category filter
    if (category) {
      query = query.eq('category', category)
    }

    // Add status filter
    if (status) {
      if (status === 'active') {
        query = query.eq('is_active', true)
      } else if (status === 'inactive') {
        query = query.eq('is_active', false)
      } else if (status === 'premium') {
        query = query.eq('status->>is_premium', 'true')
      } else if (status === 'free') {
        query = query.eq('status->>is_premium', 'false')
      } else if (status === 'featured') {
        query = query.eq('status->>is_featured', 'true')
      } else if (status === 'new') {
        query = query.eq('status->>is_new', 'true')
      }
    }

    // Add sorting
    query = query.order(sortBy, { ascending: sortOrder === 'asc' })

    // Add pagination
    query = query.range(offset, offset + limit - 1)

    const { data: templates, error, count } = await query

    if (error) {
      console.error('Error fetching templates:', error)
      return NextResponse.json({ error: 'Failed to fetch templates' }, { status: 500 })
    }

    // Get template statistics
    const { data: stats } = await supabaseAdmin
      .from('templates')
      .select('is_active, category, status')
      .then(({ data }) => {
        const total = data?.length || 0
        const active = data?.filter(t => t.is_active).length || 0
        const inactive = data?.filter(t => !t.is_active).length || 0
        const premium = data?.filter(t => t.status?.is_premium === true).length || 0
        const free = data?.filter(t => t.status?.is_premium === false).length || 0
        const featured = data?.filter(t => t.status?.is_featured === true).length || 0
        const newTemplates = data?.filter(t => t.status?.is_new === true).length || 0
        
        // Count by category
        const categoryCounts: { [key: string]: number } = {}
        data?.forEach(template => {
          const cat = template.category || 'Uncategorized'
          categoryCounts[cat] = (categoryCounts[cat] || 0) + 1
        })

        return { 
          data: { 
            total, 
            active, 
            inactive,
            premium,
            free,
            featured,
            new: newTemplates,
            categoryCounts
          } 
        }
      })

    // Get unique categories for filter
    const { data: categories } = await supabaseAdmin
      .from('templates')
      .select('category')
      .not('category', 'is', null)
      .then(({ data }) => {
        const uniqueCategories = [...new Set(data?.map(t => t.category).filter(Boolean) || [])]
        return { data: uniqueCategories }
      })

    return NextResponse.json({
      templates: templates || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      },
      stats: stats || { total: 0, active: 0, inactive: 0, premium: 0, free: 0, categoryCounts: {} },
      categories: categories || []
    })
  } catch (error) {
    console.error('Error in GET /api/admin/templates:', error)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}

// POST /api/admin/templates - Create new template from folder
export async function POST(request: NextRequest) {
  try {
    await requireAdmin()

    const { folder_name, price = 0, is_premium = false } = await request.json()

    if (!folder_name) {
      return NextResponse.json({ 
        error: 'Folder name is required' 
      }, { status: 400 })
    }

    // Check if template folder exists
    const templatePath = join(process.cwd(), 'src', 'templates', folder_name)
    if (!existsSync(templatePath)) {
      return NextResponse.json({ 
        error: 'Template folder does not exist' 
      }, { status: 400 })
    }

    // Check if template already exists in database
    const { data: existingTemplate } = await supabaseAdmin
      .from('templates')
      .select('id')
      .eq('template_path', `src/templates/${folder_name}`)
      .single()

    if (existingTemplate) {
      return NextResponse.json({ 
        error: 'Template already exists in database' 
      }, { status: 400 })
    }

    // Read config.json from template folder
    let config: any = {}
    let name = folder_name
    let description = `Template ${folder_name}`
    let category = 'Wedding'

    try {
      const configPath = join(templatePath, 'config.json')
      if (existsSync(configPath)) {
        const configContent = await readFile(configPath, 'utf-8')
        config = JSON.parse(configContent)
        
        // Extract metadata from config
        name = config.name || folder_name
        description = config.description || `Template ${folder_name}`
        category = config.category || 'Wedding'
      }
    } catch (error) {
      console.warn('Failed to read config.json:', error)
    }

    // Check if assets exist
    const assetsPath = join(process.cwd(), 'public', 'templates', folder_name)
    const hasAssets = existsSync(assetsPath)

    // Create analytics and status JSONB structures
    const analytics = {
      views: 0,
      downloads: 0,
      usage_count: 0,
      last_used: null,
      popularity_score: 0
    }

    const status = {
      is_featured: false,
      is_new: true,
      is_trending: false,
      is_premium: is_premium === true,
      tags: [category.toLowerCase()]
    }

    const other_config = {
      color_scheme: config.color_scheme || 'default',
      layout_type: config.layout_type || 'single_page',
      version: '1.0.0',
      ...config // Merge with config.json content
    }

    // Create template in database
    const { data: template, error } = await supabaseAdmin
      .from('templates')
      .insert({
        name,
        description,
        category,
        price: parseFloat(price),
        is_active: true,
        sort_order: 0,
        template_path: `src/templates/${folder_name}`,
        thumbnail_url: hasAssets ? `/templates/${folder_name}/thumbnail.jpg` : null,
        analytics,
        status,
        other_config
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating template:', error)
      return NextResponse.json({ error: 'Failed to create template' }, { status: 500 })
    }

    return NextResponse.json({ 
      message: 'Template created successfully',
      template 
    }, { status: 201 })

  } catch (error) {
    console.error('Error in POST /api/admin/templates:', error)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}

// GET /api/admin/templates/scan - Scan for available template folders
export async function GET_SCAN(request: NextRequest) {
  try {
    await requireAdmin()

    const templatesPath = join(process.cwd(), 'src', 'templates')
    
    if (!existsSync(templatesPath)) {
      return NextResponse.json({ folders: [] })
    }

    const folders = await readdir(templatesPath, { withFileTypes: true })
    const templateFolders = folders
      .filter(folder => folder.isDirectory())
      .map(folder => folder.name)

    // Get existing templates from database
    const { data: existingTemplates } = await supabaseAdmin
      .from('templates')
      .select('template_path')

    const existingPaths = existingTemplates?.map(t => t.template_path.replace('src/templates/', '')) || []

    // Filter out folders that are already in database
    const availableFolders = templateFolders.filter(folder => !existingPaths.includes(folder))

    // Read config.json for each available folder
    const foldersWithConfig = await Promise.all(
      availableFolders.map(async (folder) => {
        const configPath = join(templatesPath, folder, 'config.json')
        let config: any = {}
        
        try {
          if (existsSync(configPath)) {
            const configContent = await readFile(configPath, 'utf-8')
            config = JSON.parse(configContent)
          }
        } catch (error) {
          console.warn(`Failed to read config.json for ${folder}:`, error)
        }

        return {
          folder_name: folder,
          name: config.name || folder,
          description: config.description || `Template ${folder}`,
          category: config.category || 'Wedding',
          has_config: Object.keys(config).length > 0,
          config: config
        }
      })
    )

    return NextResponse.json({ 
      folders: foldersWithConfig,
      total: templateFolders.length,
      available: availableFolders.length
    })

  } catch (error) {
    console.error('Error scanning templates:', error)
    return NextResponse.json({ error: 'Failed to scan templates' }, { status: 500 })
  }
}
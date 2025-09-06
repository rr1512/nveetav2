import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { readdir, readFile } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

// GET /api/admin/templates/scan - Scan for available template folders
export async function GET(request: NextRequest) {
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

    // Get detailed info for each available folder
    const folderDetails = await Promise.all(
      availableFolders.map(async (folder) => {
        const folderPath = join(templatesPath, folder)
        let config: any = {}
        let name = folder
        let description = `Template ${folder}`
        let category = 'Wedding'

        try {
          const configPath = join(folderPath, 'config.json')
          if (existsSync(configPath)) {
            const configContent = await readFile(configPath, 'utf-8')
            config = JSON.parse(configContent)

            // Extract metadata from config
            name = config.name || folder
            description = config.description || `Template ${folder}`
            category = config.category || 'Wedding'
          }
        } catch (error) {
          console.warn(`Failed to read config.json for ${folder}:`, error)
        }

        // Check if assets exist
        const assetsPath = join(process.cwd(), 'public', 'templates', folder)
        const hasAssets = existsSync(assetsPath)

        return {
          folder_name: folder,
          name,
          description,
          category,
          has_config: Object.keys(config).length > 0,
          has_assets: hasAssets,
          config
        }
      })
    )

    return NextResponse.json({ 
      folders: folderDetails,
      total: templateFolders.length,
      available: availableFolders.length
    })

  } catch (error) {
    console.error('Error scanning templates:', error)
    return NextResponse.json({ error: 'Failed to scan templates' }, { status: 500 })
  }
}
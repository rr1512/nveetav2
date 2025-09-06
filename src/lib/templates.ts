import fs from 'fs'
import path from 'path'
import {
  getGalleryFotoHTML,
  getGalleryVideoHTML,
  getBacksoundPlayerHTML,
  getCountdownHTML,
  getRSVPFormHTML,
  getWishesListHTML,
  getLightboxModalHTML
} from '../components/template'


export interface TemplateField {
  key: string
  label: string
  type: 'text' | 'textarea' | 'date' | 'time' | 'image'
  default?: string
  required: boolean
}

export interface TemplateConfig {
  name: string
  description: string
  thumbnail: string
  category: string
  fields: TemplateField[]
  [key: string]: unknown // Add index signature for compatibility
}

export interface Template {
  id: string
  config: TemplateConfig
  html: string
}

// Get all available templates
export function getAvailableTemplates(): Template[] {
  const templatesDir = path.join(process.cwd(), 'src/templates')
  
  if (!fs.existsSync(templatesDir)) {
    return []
  }
  
  const templateFolders = fs.readdirSync(templatesDir, { withFileTypes: true })
    .filter(dirent => dirent.isDirectory())
    .map(dirent => dirent.name)
  
  const templates: Template[] = []
  
  for (const folder of templateFolders) {
    try {
      const configPath = path.join(templatesDir, folder, 'config.json')
      const htmlPath = path.join(templatesDir, folder, 'template.html')
      
      if (fs.existsSync(configPath) && fs.existsSync(htmlPath)) {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as TemplateConfig
        const html = fs.readFileSync(htmlPath, 'utf-8')
        
        templates.push({
          id: folder,
          config,
          html
        })
      }
    } catch (error) {
      console.error(`Error loading template ${folder}:`, error)
    }
  }
  
  return templates
}

// Get specific template by ID
export function getTemplate(templateId: string): Template | null {
  try {
    const templatesDir = path.join(process.cwd(), 'src/templates')
    const configPath = path.join(templatesDir, templateId, 'config.json')
    const htmlPath = path.join(templatesDir, templateId, 'template.html')
    
    if (!fs.existsSync(configPath) || !fs.existsSync(htmlPath)) {
      return null
    }
    
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as TemplateConfig
    const html = fs.readFileSync(htmlPath, 'utf-8')
    
    return {
      id: templateId,
      config,
      html
    }
  } catch (error) {
    console.error(`Error loading template ${templateId}:`, error)
    return null
  }
}

// Render template with data
export function renderTemplate(templateHtml: string, data: Record<string, unknown>): string {
  let rendered = templateHtml

  // Simple template engine - replace {{variable}} with data
  Object.entries(data).forEach(([key, value]) => {
    const regex = new RegExp(`{{${key}}}`, 'g')
    const stringValue = value != null ? String(value) : ''
    rendered = rendered.replace(regex, stringValue)
  })

  // Handle dot notation variables like {{love_story.content}} (but exclude {{this.property}})
  const dotNotationRegex = /{{([^{}.\s]+)\.([^{}\s]+)}}/g
  rendered = rendered.replace(dotNotationRegex, (match, parentKey, childKey) => {
    // Skip {{this.property}} patterns as they should be handled by each loop
    if (parentKey === 'this') {
      return match
    }

    const parentValue = data[parentKey]
    if (parentValue && typeof parentValue === 'object' && parentValue !== null) {
      const parentObj = parentValue as Record<string, unknown>
      const childValue = parentObj[childKey]
      return childValue !== undefined && childValue !== null ? String(childValue) : ''
    }
    return ''
  })

  // Handle variables with fallback like {{variable "default"}}
  const fallbackRegex = /{{([^"\s]+?)\s+["']([^"']+)["']}}/g
  rendered = rendered.replace(fallbackRegex, (match, variable, fallback) => {
    const trimmedVariable = variable.trim()
    let value: unknown = data

    // Handle dot notation in variable
    const parts = trimmedVariable.split('.')
    for (const part of parts) {
      if (value && typeof value === 'object' && value !== null) {
        value = (value as Record<string, unknown>)[part]
      } else {
        value = undefined
        break
      }
    }

    // Return value if exists and truthy, otherwise return fallback
    if (value !== undefined && value !== null &&
        (typeof value !== 'string' || value !== '')) {
      return String(value)
    }
    return fallback
  })

  // Handle conditional blocks {{#if variable}}...{{/if}}
  const ifRegex = /{{#if\s+([^}]+)}}([\s\S]*?){{\/if}}/g
  rendered = rendered.replace(ifRegex, (match, variable, content) => {
    // Check if variable exists and has a truthy value
    // Support dot notation like gallery.photos
    let value: unknown = data
    const parts = variable.split('.')
    for (const part of parts) {
      if (value && typeof value === 'object' && value !== null) {
        value = (value as Record<string, unknown>)[part]
      } else {
        value = undefined
        break
      }
    }

    const isTruthy = value !== undefined && value !== null &&
                    (typeof value === 'string' ? value !== '' : true) &&
                    (!Array.isArray(value) || value.length > 0)

    return isTruthy ? content : ''
  })

  // Handle unless blocks {{#unless variable}}...{{/unless}}
  const unlessRegex = /{{#unless\s+([^}]+)}}([\s\S]*?){{\/unless}}/g
  rendered = rendered.replace(unlessRegex, (match, variable, content) => {
    // Check if variable exists and has a truthy value
    // Support dot notation like gallery.photos
    let value: unknown = data
    const parts = variable.split('.')
    for (const part of parts) {
      if (value && typeof value === 'object' && value !== null) {
        value = (value as Record<string, unknown>)[part]
      } else {
        value = undefined
        break
      }
    }

    const isTruthy = value !== undefined && value !== null &&
                    (typeof value === 'string' ? value !== '' : true) &&
                    (!Array.isArray(value) || value.length > 0)

    return !isTruthy ? content : ''
  })

  // Handle equality blocks {{#eq variable "value"}}...{{/eq}}
      const eqRegex = /{{#eq\s+([^}]+)\s+"([^"]+)"}}([\s\S]*?){{\/eq}}/g
  rendered = rendered.replace(eqRegex, (match, variable, expectedValue, content) => {
    // Support dot notation like love_story.mode
    let value: unknown = data
    const parts = variable.split('.')
    for (const part of parts) {
      if (value && typeof value === 'object' && value !== null) {
        value = (value as Record<string, unknown>)[part]
      } else {
        value = undefined
        break
      }
    }

    return String(value) === expectedValue ? content : ''
  })

  // Handle each loops {{#each variable}}...{{/each}}
  const eachRegex = /{{#each\s+([^}]+)}}([\s\S]*?){{\/each}}/g
  rendered = rendered.replace(eachRegex, (match, variable, content) => {
    // Support dot notation like gallery.photos, love_story.content
    let value: unknown = data
    const parts = variable.split('.')
    for (const part of parts) {
      if (value && typeof value === 'object' && value !== null) {
        value = (value as Record<string, unknown>)[part]
      } else {
        value = undefined
        break
      }
    }

    if (!Array.isArray(value) || value.length === 0) {
      return ''
    }

    const result = value.map((item, index) => {
      let itemContent = content
      if (typeof item === 'string') {
        // If item is a string (like gallery URLs), replace {{this}} with the item
        itemContent = itemContent.replace(/{{this}}/g, item)
      } else if (typeof item === 'object' && item !== null) {
        // If item is an object, replace {{this.property}} and {{property}} with item.property
        Object.entries(item as Record<string, unknown>).forEach(([prop, propValue]) => {
          // Replace both {{this.prop}} and {{prop}} patterns
          const thisPropRegex = new RegExp(`{{this\.${prop}}}`, 'g')
          const propRegex = new RegExp(`{{${prop}}}`, 'g')

          // Convert value to string if it's not already
          const stringValue = (propValue !== null && propValue !== undefined) ? String(propValue) : ''

          itemContent = itemContent.replace(thisPropRegex, stringValue)
          itemContent = itemContent.replace(propRegex, stringValue)
        })
      }
      return itemContent
    }).join('')

    // Clean up empty HTML elements after each loop processing
    let cleanedResult = result
    // Remove empty h3 tags
    cleanedResult = cleanedResult.replace(/<h3[^>]*><\/h3>/g, '')
    // Remove empty div.timeline-title if h3 is empty
    cleanedResult = cleanedResult.replace(/<div class="timeline-title"[^>]*>\s*<h3[^>]*><\/h3>\s*<\/div>/g, '')

    return cleanedResult
  })

  // Handle special component placeholders
  const componentPlaceholders = {
    'rsvp-form': getRSVPFormHTML,
    'wishes-list': getWishesListHTML,
    'countdown': getCountdownHTML,
    'galleryfoto': getGalleryFotoHTML,
    'galleryvideo': getGalleryVideoHTML,
    'lightbox-modal': () => getLightboxModalHTML(),
    'backsound-player': getBacksoundPlayerHTML
  }

  // Replace component placeholders
  Object.entries(componentPlaceholders).forEach(([component, getHTML]) => {
    const regex = new RegExp(`{{${component}}}`, 'g')
    rendered = rendered.replace(regex, getHTML(data))
  })

  // Clean up any remaining template syntax
  rendered = rendered.replace(/{{.*?}}/g, '')

  return rendered
}





// Format date helper for templates
export function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (error) {
    console.error('Error formatting date:', error)
    return dateString
  }
}

// Format date for display (date only, no time)
export function formatDateDisplay(dateString: string): string {
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  } catch (error) {
    console.error('Error formatting date display:', error)
    return dateString
  }
}

// Format date with day name for event details
export function formatEventDate(dateString: string): string {
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  } catch (error) {
    console.error('Error formatting event date:', error)
    return dateString
  }
}

// Generate slug from title
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .trim()
}
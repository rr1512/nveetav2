/**
 * Site configuration utilities
 */

export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Nveeta'

/**
 * Generate page title with site name
 * @param pageTitle - The title of the current page
 * @returns Formatted title string
 */
export function createPageTitle(pageTitle?: string): string {
  if (!pageTitle) {
    return SITE_NAME
  }
  return `${pageTitle} | ${SITE_NAME}`
}

/**
 * Get the site name
 * @returns Site name from environment or default
 */
export function getSiteName(): string {
  return SITE_NAME
}
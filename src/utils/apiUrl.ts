import { APP_CONFIG } from '@/config/app'

/** Return the fixed Odoo URL used by this application. */
export function getApiBaseUrl(): string {
  return APP_CONFIG.odooUrl
}

/** Validate a URL for compatibility with existing callers. */
export function validateApiUrl(url: string): { valid: boolean; error?: string } {
  try {
    new URL(url)
    return { valid: true }
  } catch {
    return { valid: false, error: 'Format URL tidak valid' }
  }
}

// Standardized API service for all HTTP requests
class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: unknown
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  headers?: Record<string, string>
  body?: unknown
  requireAuth?: boolean
}

interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  status: number
}

class ApiService {
  private baseUrl = ''

  private async makeRequest<T>(
    endpoint: string,
    options: ApiRequestOptions = {}
  ): Promise<ApiResponse<T>> {
    const {
      method = 'GET',
      headers = {},
      body,
      requireAuth = true
    } = options

    try {
      const requestHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
        ...headers,
      }

      // Add auth token if required (will be handled by cookies automatically)
      // No need to manually add Authorization header for Next.js API routes

      const config: RequestInit = {
        method,
        headers: requestHeaders,
      }

      if (body && method !== 'GET') {
        config.body = JSON.stringify(body)
      }

      const response = await fetch(`${this.baseUrl}${endpoint}`, config)
      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        const errorMessage = responseData?.error || `Request failed with status ${response.status}`
        throw new ApiError(errorMessage, response.status, responseData)
      }

      return {
        success: true,
        data: responseData,
        status: response.status,
      }
    } catch (error) {
      if (error instanceof ApiError) {
        return {
          success: false,
          error: error.message,
          status: error.status,
        }
      }

      // Network error or other unexpected error
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
        status: 0,
      }
    }
  }

  // Authentication endpoints
  async login(credentials: { email: string; password: string }) {
    return this.makeRequest('/api/auth/login', {
      method: 'POST',
      body: credentials,
      requireAuth: false,
    })
  }

  async register(userData: { name: string; email: string; password: string }) {
    return this.makeRequest('/api/auth/register', {
      method: 'POST',
      body: userData,
      requireAuth: false,
    })
  }

  async logout() {
    return this.makeRequest('/api/auth/logout', {
      method: 'POST',
    })
  }

  async changePassword(passwordData: { currentPassword: string; newPassword: string }) {
    return this.makeRequest('/api/auth/change-password', {
      method: 'PUT',
      body: passwordData,
    })
  }

  async updateProfile(profileData: { name: string; email: string }) {
    return this.makeRequest('/api/auth/update-profile', {
      method: 'PUT',
      body: profileData,
    })
  }

  // Generic request method for custom endpoints
  async request<T>(
    endpoint: string,
    options?: ApiRequestOptions
  ): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(endpoint, options)
  }
}

// Export singleton instance
export const apiService = new ApiService()

// Export error class for type checking
export { ApiError }

// Helper function to handle API responses in components
export function handleApiResponse<T>(
  response: ApiResponse<T>,
  options: {
    onSuccess?: (data: T) => void
    onError?: (error: string) => void
    throwOnError?: boolean
  } = {}
) {
  const { onSuccess, onError, throwOnError = false } = options

  if (response.success && response.data) {
    onSuccess?.(response.data)
    return response.data
  }

  if (response.error) {
    onError?.(response.error)
    if (throwOnError) {
      throw new Error(response.error)
    }
  }

  return null
}
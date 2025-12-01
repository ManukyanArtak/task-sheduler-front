const BASE_URL = 'http://localhost:3000'

export interface ApiError {
  statusCode: number
  message: string | string[]
  timestamp: string
  path: string
}

export class ApiException extends Error {
  public statusCode: number
  public path: string
  public messages: string | string[]

  constructor(statusCode: number, message: string | string[], path: string) {
    super(Array.isArray(message) ? message.join(', ') : message)
    this.name = 'ApiException'
    this.statusCode = statusCode
    this.path = path
    this.messages = message
  }
}

// Token getter function - will be set by auth store
let getToken: (() => string | null) | null = null
// Logout function - will be set by auth store
let logoutFn: (() => void) | null = null
// Redirect function - will be set by router
let redirectFn: ((path: string) => void) | null = null

export function setTokenGetter(fn: () => string | null) {
  getToken = fn
}

export function setLogoutHandler(fn: () => void) {
  logoutFn = fn
}

export function setRedirectHandler(fn: (path: string) => void) {
  redirectFn = fn
}

function getTokenFromStorage(): string | null {
  try {
    const stored = localStorage.getItem('task_dashboard_auth')
    if (stored) {
      const parsed = JSON.parse(stored)
      return parsed.token || null
    }
  } catch (error) {
    // Ignore errors
  }
  return null
}

function getHeaders(): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }

  // Get token from getter function or localStorage
  let token: string | null = null
  if (getToken) {
    token = getToken()
  }

  // Fallback to localStorage if getter doesn't return a token
  if (!token) {
    token = getTokenFromStorage()
  }

  // Add Authorization header if token is available
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  return headers
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error: ApiError = await response.json().catch(() => ({
      statusCode: response.status,
      message: response.statusText,
      timestamp: new Date().toISOString(),
      path: response.url,
    }))

    // Auto-logout on 401 Unauthorized
    if (response.status === 401 && logoutFn) {
      logoutFn()
      // Redirect to login page
      if (redirectFn) {
        redirectFn('/login')
      }
    }

    throw new ApiException(error.statusCode, error.message, error.path)
  }

  // Handle empty responses
  const contentType = response.headers.get('content-type')
  if (!contentType || !contentType.includes('application/json')) {
    return {} as T
  }

  return response.json()
}

export async function apiGet<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
  const url = new URL(`${BASE_URL}${endpoint}`)
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value) {
        url.searchParams.append(key, value)
      }
    })
  }

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: getHeaders(),
  })

  return handleResponse<T>(response)
}

export async function apiPost<T>(endpoint: string, data?: unknown): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: getHeaders(),
    body: data ? JSON.stringify(data) : undefined,
  })

  return handleResponse<T>(response)
}

export async function apiPatch<T>(endpoint: string, data?: unknown): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: data ? JSON.stringify(data) : undefined,
  })

  return handleResponse<T>(response)
}

export async function apiDelete<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'DELETE',
    headers: getHeaders(),
  })

  return handleResponse<T>(response)
}

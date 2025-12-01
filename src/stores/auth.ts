import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { authService } from '../services/authService'
import { setTokenGetter, setLogoutHandler } from '../services/api'
import type { AuthUser, LoginCredentials } from '../types/auth'
import type { User } from '../types/user'

const AUTH_STORAGE_KEY = 'task_dashboard_auth'

function userToAuthUser(user: User): AuthUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const token = ref<string | null>(null)
  const isLoading = ref(false)

  const loadFromStorageSync = () => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        token.value = parsed.token
        if (parsed.user) {
          user.value = parsed.user
        }
      }
    } catch (error) {
      console.error('Failed to load auth from storage:', error)
    }
  }

  const validateAuth = async () => {
    if (!token.value) {
      return
    }

    isLoading.value = true
    try {
      const currentUser = await authService.getCurrentUser()
      user.value = userToAuthUser(currentUser)
      localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({
          user: user.value,
          token: token.value,
        }),
      )
    } catch (error) {
      console.error('Failed to validate auth:', error)
      user.value = null
      token.value = null
      localStorage.removeItem(AUTH_STORAGE_KEY)
    } finally {
      isLoading.value = false
    }
  }

  loadFromStorageSync()
  validateAuth()

  setTokenGetter(() => token.value)
  setLogoutHandler(() => {
    logout()
  })

  const isAuthenticated = computed(() => {
    return token.value !== null && user.value !== null
  })

  const login = async (credentials: LoginCredentials): Promise<void> => {
    const response = await authService.login(credentials)
    token.value = response.access_token

    try {
      const currentUser = await authService.getCurrentUser()
      user.value = userToAuthUser(currentUser)

      localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({
          user: user.value,
          token: response.access_token,
        }),
      )
    } catch (error) {
      token.value = null
      throw new Error('Failed to fetch user information after login')
    }
  }

  const refreshUser = async (): Promise<void> => {
    if (!token.value) {
      throw new Error('No token available')
    }

    try {
      const currentUser = await authService.getCurrentUser()
      user.value = userToAuthUser(currentUser)
      localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({
          user: user.value,
          token: token.value,
        }),
      )
    } catch (error) {
      logout()
      throw error
    }
  }

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    user.value = null
    token.value = null
  }

  return {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    logout,
    refreshUser,
    validateAuth,
  }
})

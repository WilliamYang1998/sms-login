import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as loginApi, logout as logoutApi } from '../services/auth'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(null)
  const user = ref(null)

  const isAuthenticated = computed(() => !!token.value)

  function loadFromStorage() {
    const localToken = localStorage.getItem('token')
    const sessionToken = sessionStorage.getItem('token')

    if (localToken) {
      token.value = localToken
      const userData = localStorage.getItem('user')
      user.value = userData ? JSON.parse(userData) : null
    } else if (sessionToken) {
      token.value = sessionToken
      const userData = sessionStorage.getItem('user')
      user.value = userData ? JSON.parse(userData) : null
    }
  }

  async function login(phone, code, rememberMe = false) {
    const res = await loginApi(phone, code, rememberMe)
    const { token: newToken, user: newUser } = res.data.data

    token.value = newToken
    user.value = newUser

    const storage = rememberMe ? localStorage : sessionStorage
    storage.setItem('token', newToken)
    storage.setItem('user', JSON.stringify(newUser))

    return res.data
  }

  async function logout() {
    try {
      await logoutApi()
    } catch {
      // Even if API fails, clear local state
    }
    token.value = null
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')
  }

  loadFromStorage()

  return { token, user, isAuthenticated, login, logout, loadFromStorage }
})

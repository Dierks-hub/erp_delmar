import axios from 'axios'

import router from '@/router'
import { useConnectionStore } from '@/stores/connection'
import { useAuthStore } from '@/stores/auth'

const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'

export function createApiInstance(config = {}) {
  const instance = axios.create({
    baseURL,
    timeout: 10000,
    withCredentials: true,
    ...config,
  })

  instance.interceptors.response.use(
    (response) => {
      useConnectionStore().setBackendUp()
      return response
    },
    (error) => {
      if (!error.response) {
        useConnectionStore().setBackendDown()
      }

      const esVerificacion = error.config?.url?.includes('/auth/yo')

      if (error.response?.status === 401 && !esVerificacion) {
        useAuthStore().usuario = null
        router.replace({ name: 'login', query: { volverA: router.currentRoute.value.fullPath } })
      }

      return Promise.reject(error)
    },
  )

  return instance
}

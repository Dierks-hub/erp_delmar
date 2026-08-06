import axios from 'axios'

import { useConnectionStore } from '@/stores/connection'

const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'

export function createApiInstance(config = {}) {
  const instance = axios.create({
    baseURL,
    timeout: 10000,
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
      return Promise.reject(error)
    },
  )

  return instance
}

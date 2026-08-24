import { defineStore } from 'pinia'
import { ref } from 'vue'

import { publicApi } from '@/api/publicApi'

export const useDashboardStore = defineStore('dashboard', () => {
  const resumen = ref(null)
  const loading = ref(false)
  const error = ref(null)

  async function fetchResumen() {
    loading.value = true
    error.value = null
    try {
      const { data } = await publicApi.get('/dashboard')
      resumen.value = data
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  }

  const series = ref(null)
  const seriesLoading = ref(false)

  async function fetchSeries() {
    seriesLoading.value = true
    try {
      const { data } = await publicApi.get('/dashboard/series')
      series.value = data
    } catch (e) {
      error.value = e
    } finally {
      seriesLoading.value = false
    }
  }

  return { resumen, loading, error, fetchResumen, series, seriesLoading, fetchSeries }
})

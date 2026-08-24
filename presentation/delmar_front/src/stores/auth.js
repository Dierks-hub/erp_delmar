import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import { publicApi } from '@/api/publicApi'

export const useAuthStore = defineStore('auth', () => {
  const usuario = ref(null)
  const entrando = ref(false)

  // Empieza en null y no en false: al arrancar todavía no se sabe si hay
  // sesión, y esa diferencia es la que evita que el guard mande al login antes
  // de preguntar.
  const sesionVerificada = ref(false)

  const autenticado = computed(() => Boolean(usuario.value))

  async function login(credenciales) {
    entrando.value = true
    try {
      const { data } = await publicApi.post('/auth/login', credenciales)
      usuario.value = data
      sesionVerificada.value = true
      return data
    } finally {
      entrando.value = false
    }
  }

  async function logout() {
    try {
      await publicApi.post('/auth/logout')
    } finally {
      // Aunque el servidor falle, la sesión se cierra en el front: dejar al
      // usuario "adentro" tras pedir salir es peor que un error silencioso.
      usuario.value = null
    }
  }

  // La llama el guard antes de la primera navegación. Un 401 acá es la
  // respuesta normal cuando no hay sesión, no un error que haya que mostrar.
  async function verificarSesion() {
    try {
      const { data } = await publicApi.get('/auth/yo')
      usuario.value = data
    } catch {
      usuario.value = null
    } finally {
      sesionVerificada.value = true
    }
  }

  return { usuario, autenticado, entrando, sesionVerificada, login, logout, verificarSesion }
})

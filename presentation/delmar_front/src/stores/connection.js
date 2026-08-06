import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useConnectionStore = defineStore('connection', () => {
  const isBackendDown = ref(false)

  function setBackendUp() {
    isBackendDown.value = false
  }

  function setBackendDown() {
    isBackendDown.value = true
  }

  return { isBackendDown, setBackendUp, setBackendDown }
})

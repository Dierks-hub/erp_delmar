import { computed, ref, watch } from 'vue'

const clave = 'delmar:tema'
const claro = 'claro'
const oscuro = 'oscuro'

// Se exporta el ref además del composable: los gráficos lo leen para depender
// del tema sin ser componentes.
export const tema = ref(temaInicial())

function temaInicial() {
  const guardado = localStorage.getItem(clave)
  if (guardado === claro || guardado === oscuro) return guardado

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? oscuro : claro
}

function aplicar(valor) {
  document.documentElement.dataset.tema = valor
  localStorage.setItem(clave, valor)
}
aplicar(tema.value)
watch(tema, aplicar)

export function useTema() {
  const esOscuro = computed(() => tema.value === oscuro)

  function alternar() {
    tema.value = esOscuro.value ? claro : oscuro
  }

  return { tema, esOscuro, alternar }
}

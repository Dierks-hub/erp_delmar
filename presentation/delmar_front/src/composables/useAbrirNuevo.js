import { onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/**
 * Abre el diálogo de creación de una página cuando la ruta llega con `?nuevo=1`.
 * Lo usa el menú rápido del botón "+" del Sidebar para, en un solo toque,
 * navegar a la pestaña y dejar el modal abierto.
 *
 * Limpia el query apenas lo consume: si quedara en la URL, recargar o volver
 * atrás reabriría el modal sin que el usuario lo pida.
 *
 * @param {import('vue').Ref<boolean>|Function} abrir ref del `v-model:visible`
 *   del diálogo, o una función que lo abra. Usa la función cuando abrir implique
 *   algo más que poner el flag en true (por ejemplo, limpiar el ítem en edición).
 */
export function useAbrirNuevo(abrir) {
  const route = useRoute()
  const router = useRouter()

  function abrirSiCorresponde() {
    if (route.query.nuevo === undefined) return

    if (typeof abrir === 'function') abrir()
    else abrir.value = true

    const { nuevo, ...restoQuery } = route.query
    router.replace({ query: restoQuery })
  }

  onMounted(abrirSiCorresponde)
  // También cubre el caso de ya estar parado en la página y elegir la acción.
  watch(() => route.query.nuevo, abrirSiCorresponde)
}

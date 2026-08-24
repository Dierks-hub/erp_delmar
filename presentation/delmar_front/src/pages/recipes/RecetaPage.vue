<script setup>
import { computed, onMounted, ref } from 'vue'
import { Box, SearchMinus, SlidersH } from '@primeicons/vue'
import { useRecetasStore } from '@/stores/recetas'
import { useTiposRecetaStore } from '@/stores/tiposReceta'
import { useAbrirNuevo } from '@/composables/useAbrirNuevo'
import Icons from '@/assets/icon/Icons.vue'
import CardSkeleton from '@/components/CardSkeleton.vue'
import RecetaCard from '@/components/RecetaCard.vue'
import SearchInput from '@/components/SearchInput.vue'
import NewRecetaDialog from './NewRecetaDialog.vue'

const recetasStore = useRecetasStore()
const tiposRecetaStore = useTiposRecetaStore()
const searchQuery = ref('')
const showRecetaDialog = ref(false)

useAbrirNuevo(showRecetaDialog)

/* --- Filtros --- */

// Una receta puede no tener tipo, así que "Sin tipo" necesita ser una opción
// elegible y no la ausencia de filtro.
const sinTipo = '__sin_tipo__'

const filtrosVacios = () => ({ tipos: [] })

// `aplicados` es lo que filtra la lista; `borrador` es lo que se está editando
// dentro del popover, para que la lista recién cambie al tocar "Aplicar".
const aplicados = ref(filtrosVacios())
const borrador = ref(filtrosVacios())
const filtroPanel = ref(null)

const opcionesTipo = computed(() => [{ id: sinTipo, nombre: 'Sin tipo' }, ...tiposRecetaStore.tipos])

const cantidadFiltros = computed(() => aplicados.value.tipos.length)

function abrirFiltros(event) {
  borrador.value = { tipos: [...aplicados.value.tipos] }
  filtroPanel.value.toggle(event)
}

function aplicarFiltros() {
  aplicados.value = { ...borrador.value }
  filtroPanel.value?.hide()
}

function limpiarFiltros() {
  borrador.value = filtrosVacios()
  aplicados.value = filtrosVacios()
  filtroPanel.value?.hide()
}

const filteredRecetas = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  const { tipos } = aplicados.value

  return recetasStore.recetas.filter((receta) => {
    if (query && !receta.nombre.toLowerCase().includes(query)) return false
    if (tipos.length && !tipos.includes(receta.tipo_receta_id ?? sinTipo)) return false
    return true
  })
})

// Mismo criterio que en el resto de las vistas: el loader es sólo para la
// primera carga y el error sólo si no quedó nada viejo que mostrar.
const cargaInicial = computed(() => recetasStore.loading && !recetasStore.recetas.length)
const errorSinDatos = computed(() => recetasStore.error && !recetasStore.recetas.length)

onMounted(() => {
  recetasStore.fetchRecetas()
  tiposRecetaStore.fetchTipos()
})
</script>

<template>
  <div class="flex flex-col gap-4 overflow-x-hidden">
    <div class="flex flex-row gap-2">
      <Button class="ml-auto" rounded @click="showRecetaDialog = true">
        <Icons name="add" size="16px"></Icons>
        Nueva
      </Button>
    </div>
    <SearchInput v-model="searchQuery" placeholder="Buscar receta...">
      <template #acciones>
        <button
          type="button"
          class="absolute top-1/2 right-1 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full transition-colors"
          :class="cantidadFiltros ? 'text-tinta hover:bg-tinta/10' : 'text-tinta-suave hover:bg-tinta/5'"
          :aria-label="cantidadFiltros ? `Filtrar recetas (${cantidadFiltros} activos)` : 'Filtrar recetas'"
          @click="abrirFiltros"
        >
          <SlidersH :size="18" />
          <span v-if="cantidadFiltros" class="absolute top-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-tinta text-[10px] font-bold text-superficie">
            {{ cantidadFiltros }}
          </span>
        </button>
      </template>
    </SearchInput>

    <Popover ref="filtroPanel" class="max-sm:left-4! max-sm:right-4! max-sm:w-auto! sm:w-72! rounded-2xl!">
      <div class="flex flex-col gap-3">
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="filtro-tipo">Tipo de receta</label>
          <MultiSelect
            id="filtro-tipo"
            v-model="borrador.tipos"
            :options="opcionesTipo"
            optionLabel="nombre"
            optionValue="id"
            placeholder="Todos"
            :maxSelectedLabels="2"
            selectedItemsLabel="{0} tipos"
            :loading="tiposRecetaStore.loading"
            class="rounded-2xl!"
            fluid
          />
        </div>

        <Divider class="my-1!" />

        <div class="flex justify-end gap-2">
          <Button label="Limpiar" severity="secondary" outlined rounded type="button" @click="limpiarFiltros" />
          <Button label="Aplicar" rounded type="button" @click="aplicarFiltros" />
        </div>
      </div>
    </Popover>

    <p v-if="errorSinDatos" class="text-u-danger-500">No se pudieron cargar las recetas.</p>
    <!-- Misma grilla que la lista real, para que la pantalla no salte al llegar
         los datos. -->
    <div v-else-if="cargaInicial" class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
      <CardSkeleton :cantidad="6" con-icono />
    </div>

    <div v-else-if="!recetasStore.recetas.length" class="flex flex-col items-center justify-center gap-2 p-10">
      <Box class="text-tinta-suave" :size="40" />
      <p class="font-medium text-tinta-suave">Todavía no cargaste ninguna receta</p>
      <p class="text-sm text-tinta-tenue">Usa el botón "Nueva" para agregar la primera</p>
    </div>
    <div v-else-if="!filteredRecetas.length" class="flex flex-col items-center justify-center gap-2 p-10">
      <SearchMinus class="text-tinta-suave" :size="40" />
      <p class="font-medium text-tinta-suave">Ninguna receta coincide con la búsqueda</p>
    </div>

    <div v-else class="grid grid-cols-1 gap-2 transition-opacity sm:grid-cols-2 lg:grid-cols-3" :class="{ 'opacity-60': recetasStore.loading }">
      <RouterLink v-for="receta in filteredRecetas" :key="receta.id" :to="{ name: 'receta-detalle', params: { id: receta.id } }" class="block min-w-0">
        <RecetaCard :receta="receta" />
      </RouterLink>
    </div>

    <NewRecetaDialog v-model:visible="showRecetaDialog" />
  </div>
</template>

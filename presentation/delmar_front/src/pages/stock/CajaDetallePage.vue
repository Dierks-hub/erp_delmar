<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Plus, ExclamationTriangle, Pencil } from '@primeicons/vue'
import { push } from 'notivue'
import { useCajasStore } from '@/stores/cajas'
import { useProductsStore } from '@/stores/products'
import { useAppConfirm } from '@/composables/useConfirmDialog'
import { isLowStock } from '@/utils/stock'
import CardSkeleton from '@/components/CardSkeleton.vue'
import InsumoCard from '@/components/InsumoCard.vue'
import SearchInput from '@/components/SearchInput.vue'
import NewProductDialog from '@/pages/products/NewProductDialog.vue'
import NewCajaDialog from './NewCajaDialog.vue'

const route = useRoute()
const router = useRouter()
const cajasStore = useCajasStore()
const productsStore = useProductsStore()
const confirm = useAppConfirm()

const showProductDialog = ref(false)
const showCajaDialog = ref(false)
const editingProduct = ref(null)
const searchQuery = ref('')
const soloBajoMinimo = ref(false)

const caja = computed(() => cajasStore.currentCaja)
const insumos = computed(() => productsStore.cajaProducts)

const insumosFiltrados = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return insumos.value.filter((insumo) => {
    if (soloBajoMinimo.value && !isLowStock(insumo)) return false
    if (!query) return true
    return `${insumo.nombre} ${insumo.marca_nombre ?? ''}`.toLowerCase().includes(query)
  })
})

const cargandoCaja = computed(() => cajasStore.loadingCaja && !caja.value)
const errorCaja = computed(() => cajasStore.currentCajaError && !caja.value)
const cargandoInsumos = computed(() => productsStore.loadingCajaProducts && !insumos.value.length)
const errorInsumos = computed(() => productsStore.cajaProductsError && !insumos.value.length)

const bajoMinimo = computed(() => insumos.value.filter(isLowStock).length)

// Al dar de baja la caja esta vista deja de tener sentido: se vuelve al listado.
function volverAStock() {
  router.push({ name: 'stock' })
}

function openNewProduct() {
  editingProduct.value = null
  showProductDialog.value = true
}

function openEditProduct(insumo) {
  editingProduct.value = insumo
  showProductDialog.value = true
}

function confirmDelete(insumo) {
  confirm.ask({
    header: 'Eliminar insumo',
    severity: 'danger',
    confirmar: 'Sí, eliminar',
    cancelar: 'No, mantenerlo',
    message: `¿Seguro que quieres eliminar "${insumo.nombre}"? Esta acción no se puede deshacer.`,
    accept: async () => {
      try {
        await productsStore.deleteProduct(insumo.id)
        push.success('Insumo eliminado.')
      } catch (e) {
        confirm.avisarError(e, 'No se pudo eliminar el insumo.')
      }
    },
  })
}

onMounted(() => {
  cajasStore.fetchCaja(route.params.id)
  productsStore.fetchProductsByCaja(route.params.id)
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <p v-if="errorCaja" class="text-u-danger-500">No se pudo cargar la caja.</p>
    <!-- Sólo el encabezado: los insumos tienen su propio estado de carga más
         abajo, porque son dos peticiones distintas y llegan por separado. -->
    <div v-else-if="cargandoCaja" class="flex flex-col gap-2">
      <Skeleton width="12rem" height="1.5rem" />
      <Skeleton width="7rem" height="0.9rem" />
      <Skeleton height="0.25rem" class="mt-2!" />
    </div>

    <template v-else-if="caja">
      <header class="flex flex-col gap-1">
        <div class="flex items-center justify-between gap-2">
          <span class="flex min-w-0 flex-row gap-1 items-center text-xl font-semibold text-tinta">
            <span class="truncate">{{ caja.nombre }}</span>
          </span>
          <Button severity="secondary"  rounded aria-label="Editar caja" @click="showCajaDialog = true">
            <Pencil :size="20" />
            Editar
          </Button>
        </div>
        <p class="text-sm text-tinta-suave">{{ caja.categoria_nombre ?? 'Sin categoría' }}</p>
        <p v-if="caja.descripcion" class="text-sm text-tinta">{{ caja.descripcion }}</p>
      </header>

      <section class="flex flex-col gap-2">
        <p class="text-sm text-tinta-suave">Cada insumo es una marca o formato distinto de esta familia. El stock se cuenta en envases, no en su contenido.</p>

        <div class="flex items-center justify-between gap-2">
          <h2 class="text-sm font-medium text-tinta">Insumos de esta caja</h2>
          <span v-if="insumos.length" class="text-sm text-tinta-suave">Cant. {{ insumos.length }}</span>
        </div>
        <button
          v-if="bajoMinimo"
          type="button"
          class="flex w-fit items-center gap-1 rounded-full border px-3 py-1 text-xs transition-colors"
          :class="soloBajoMinimo ? 'border-u-danger-500 bg-u-danger-500/15 text-u-danger-700 dark:text-u-danger-400' : 'border-borde text-tinta-suave hover:bg-tinta/5'"
          :aria-pressed="soloBajoMinimo"
          @click="soloBajoMinimo = !soloBajoMinimo"
        >
          <ExclamationTriangle :size="12" />
          {{ bajoMinimo }} bajo mínimo
        </button>

        <p v-if="errorInsumos" class="text-u-danger-500">No se pudieron cargar los insumos.</p>
        <div v-else-if="cargandoInsumos" class="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <CardSkeleton :cantidad="4" />
        </div>

        <template v-else>
          <button
            type="button"
            class="flex min-h-15 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-borde bg-tinta/5 text-sm font-medium text-tinta transition-colors hover:bg-tinta/10"
            @click="openNewProduct"
          >
            <Plus :size="16" />
            Agregar insumo
          </button>

          <SearchInput v-if="insumos.length > 4" v-model="searchQuery" placeholder="Buscar por nombre o marca..." />

          <p v-if="insumos.length && !insumosFiltrados.length" class="text-sm text-tinta-suave">Ningún insumo coincide con el filtro.</p>

          <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <InsumoCard v-for="insumo in insumosFiltrados" :key="insumo.id" :insumo="insumo" @editar="openEditProduct" @eliminar="confirmDelete" />
          </div>
        </template>
      </section>
    </template>

    <NewProductDialog v-model:visible="showProductDialog" :product="editingProduct" :cajaId="route.params.id" />
    <NewCajaDialog
      v-model:visible="showCajaDialog"
      :caja="caja"
      :insumos="insumos.length"
      @eliminada="volverAStock"
    />
  </div>
</template>

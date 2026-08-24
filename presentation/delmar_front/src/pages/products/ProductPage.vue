<script setup>
import { computed, onMounted, ref } from 'vue'
import { SearchMinus, Question, SlidersH } from '@primeicons/vue'
import { push } from 'notivue'

import Icons from '@/assets/icon/Icons.vue'
import { useProductsStore } from '@/stores/products'
import { useCajasStore } from '@/stores/cajas'
import { useMarcasStore } from '@/stores/marcas'
import { useAppConfirm } from '@/composables/useConfirmDialog'
import { isLowStock } from '@/utils/stock'

import CardSkeleton from '@/components/CardSkeleton.vue'
import InsumoCard from '@/components/InsumoCard.vue'
import SearchInput from '@/components/SearchInput.vue'
import NewProductDialog from './NewProductDialog.vue'

const productsStore = useProductsStore()
const cajasStore = useCajasStore()
const marcasStore = useMarcasStore()
const confirm = useAppConfirm()
const searchQuery = ref('')
const showProductDialog = ref(false)
const editingProduct = ref(null)

function openEditProduct(product) {
  editingProduct.value = product
  showProductDialog.value = true
}

function confirmDelete(product) {
  confirm.ask({
    header: 'Eliminar insumo',
    severity: 'danger',
    confirmar: 'Sí, eliminar',
    cancelar: 'No, mantenerlo',
    message: `¿Seguro que quieres eliminar "${product.nombre}"? Esta acción no se puede deshacer.`,
    accept: async () => {
      try {
        await productsStore.deleteProduct(product.id)
        push.success('Insumo eliminado.')
      } catch (e) {
        confirm.avisarError(e, 'No se pudo eliminar el insumo.')
      }
    },
  })
}

function openNewProduct() {
  editingProduct.value = null
  showProductDialog.value = true
}

const sinMarca = '__sin_marca__'

const filtrosVacios = () => ({ cajas: [], marcas: [], soloStockBajo: false })

const aplicados = ref(filtrosVacios())
const borrador = ref(filtrosVacios())
const filtroPanel = ref(null)

const opcionesMarca = computed(() => [{ id: sinMarca, nombre: 'Sin marca' }, ...marcasStore.marcas])

const cantidadFiltros = computed(() => aplicados.value.cajas.length + aplicados.value.marcas.length + (aplicados.value.soloStockBajo ? 1 : 0))

function abrirFiltros(event) {
  borrador.value = {
    cajas: [...aplicados.value.cajas],
    marcas: [...aplicados.value.marcas],
    soloStockBajo: aplicados.value.soloStockBajo,
  }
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

const filteredProducts = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  const { cajas, marcas, soloStockBajo } = aplicados.value

  return productsStore.products.filter((product) => {
    if (query) {
      const texto = `${product.nombre} ${product.marca_nombre ?? ''}`.toLowerCase()
      if (!texto.includes(query)) return false
    }
    if (cajas.length && !cajas.includes(product.caja_id)) return false
    if (marcas.length && !marcas.includes(product.marca_id ?? sinMarca)) return false
    if (soloStockBajo && !isLowStock(product)) return false
    return true
  })
})

const cargaInicial = computed(() => productsStore.loading && !productsStore.products.length)
const errorSinDatos = computed(() => productsStore.error && !productsStore.products.length)

onMounted(() => {
  productsStore.fetchProducts()
  cajasStore.fetchCajas()
  marcasStore.fetchMarcas()
})
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-row gap-2">
      <Button class="ml-auto" rounded @click="openNewProduct">
          <Icons name="add" size="16px"></Icons>
          Nuevo
      </Button>
    </div>

    <SearchInput v-model="searchQuery" placeholder="Buscar por nombre o marca...">
      <template #acciones>
        <button
          type="button"
          class="absolute top-1/2 right-1 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full transition-colors"
          :class="cantidadFiltros ? 'text-tinta hover:bg-tinta/10' : 'text-tinta-suave hover:bg-tinta/5'"
          :aria-label="cantidadFiltros ? `Filtrar insumos (${cantidadFiltros} activos)` : 'Filtrar insumos'"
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
          <label class="text-sm font-medium" for="filtro-caja">Caja</label>
          <MultiSelect
            class="rounded-2xl!"
            id="filtro-caja"
            v-model="borrador.cajas"
            :options="cajasStore.cajas"
            optionLabel="nombre"
            optionValue="id"
            placeholder="Todas"
            :maxSelectedLabels="2"
            selectedItemsLabel="{0} cajas"
            :loading="cajasStore.loading"
            fluid
          />
        </div>

        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="filtro-marca">Marca</label>
          <MultiSelect
            class="rounded-2xl!"
            id="filtro-marca"
            v-model="borrador.marcas"
            :options="opcionesMarca"
            optionLabel="nombre"
            optionValue="id"
            placeholder="Todas"
            :maxSelectedLabels="2"
            selectedItemsLabel="{0} marcas"
            :loading="marcasStore.loading"
            filter
            fluid
          />
        </div>

        <div class="flex items-center gap-2">
          <ToggleSwitch v-model="borrador.soloStockBajo" inputId="filtro-stock" />
          <label class="text-sm" for="filtro-stock">Solo stock bajo</label>
        </div>

        <Divider class="my-1!" />

        <div class="flex justify-end gap-2">
          <Button label="Limpiar" severity="secondary" outlined type="button" rounded @click="limpiarFiltros" />
          <Button severity="contrast" label="Aplicar" type="button" rounded @click="aplicarFiltros" />
        </div>
      </div>
    </Popover>

    <p v-if="errorSinDatos" class="text-u-danger-500">No se pudieron cargar los productos.</p>

    <!-- La misma grilla que la lista real: el esqueleto ocupa el sitio que van a
         ocupar las cards, así la pantalla no salta al llegar los datos. -->
    <div v-else-if="cargaInicial" class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
      <CardSkeleton :cantidad="6" />
    </div>

    <div v-else-if="!productsStore.products.length" class="flex flex-col items-center gap-2 justify-center p-10">
      <Question class="text-tinta-suave" :size="40"></Question>
      <p class="text-tinta-suave font-medium">Todavía no cargaste ningún insumo</p>
      <p class="text-tinta-tenue text-sm">Usa el botón "Nuevo" para agregar el primero</p>
    </div>
    <div v-else-if="!filteredProducts.length" class="flex flex-col items-center gap-2 justify-center p-10">
      <SearchMinus class="text-tinta-suave" :size="40" />
      <p class="text-tinta-suave font-medium">Ningún insumo coincide con la búsqueda</p>
      <Button v-if="cantidadFiltros" label="Limpiar filtros" severity="secondary" text @click="limpiarFiltros" />
    </div>

    <div v-else class="grid grid-cols-1 gap-2 transition-opacity sm:grid-cols-2 lg:grid-cols-3" :class="{ 'opacity-60': productsStore.loading }">
      <InsumoCard v-for="product in filteredProducts" :key="product.id" :insumo="product" @editar="openEditProduct" @eliminar="confirmDelete" />
    </div>

    <NewProductDialog v-model:visible="showProductDialog" :product="editingProduct" />
  </div>
</template>

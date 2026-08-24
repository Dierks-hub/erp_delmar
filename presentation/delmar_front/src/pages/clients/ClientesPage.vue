<script setup>
import { computed, onMounted, ref } from 'vue'
import { Question, SearchMinus } from '@primeicons/vue'
import { push } from 'notivue'
import { useClientesStore } from '@/stores/clientes'
import { useAppConfirm } from '@/composables/useConfirmDialog'
import Icons from '@/assets/icon/Icons.vue'

import CardSkeleton from '@/components/CardSkeleton.vue'
import ClienteCard from '@/components/ClienteCard.vue'
import SearchInput from '@/components/SearchInput.vue'
import NewClientDialog from './NewClientDialog.vue'

const clientesStore = useClientesStore()
const confirm = useAppConfirm()
const searchQuery = ref('')
const showClientDialog = ref(false)
const editingClient = ref(null)

function openNewClient() {
  editingClient.value = null
  showClientDialog.value = true
}

function openEditClient(client) {
  editingClient.value = client
  showClientDialog.value = true
}

function confirmDelete(client) {
  confirm.ask({
    header: 'Eliminar cliente',
    severity: 'danger',
    confirmar: 'Sí, eliminar',
    cancelar: 'No, mantenerlo',
    message: `¿Seguro que quieres eliminar a "${client.nombre}"? Esta acción no se puede deshacer.`,
    accept: async () => {
      try {
        await clientesStore.deleteCliente(client.id)
        push.success('Cliente eliminado.')
      } catch (e) {
        confirm.avisarError(e, 'No se pudo eliminar el cliente.')
      }
    },
  })
}

const filteredClients = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return clientesStore.clientes
  return clientesStore.clientes.filter((client) => client.nombre.toLowerCase().includes(query))
})

const cargaInicial = computed(() => clientesStore.loading && !clientesStore.clientes.length)
const errorSinDatos = computed(() => clientesStore.error && !clientesStore.clientes.length)

onMounted(() => {
  clientesStore.fetchClientes()
})
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-row gap-2">
      <Button class="ml-auto" rounded @click="openNewClient">
        <Icons name="add" size="16px"></Icons>
        Nuevo
      </Button>
    </div>

    <SearchInput v-model="searchQuery" placeholder="Buscar cliente..." />
    <p v-if="errorSinDatos" class="text-u-danger-500">No se pudieron cargar los clientes.</p>

    <!-- icono-circular por el avatar con la inicial del cliente. -->
    <div v-else-if="cargaInicial" class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
      <CardSkeleton :cantidad="6" con-icono icono-circular />
    </div>

    <div v-else-if="!clientesStore.clientes.length" class="flex flex-col items-center justify-center gap-2 p-10">
      <Question class="text-tinta-suave" :size="40" />
      <p class="font-medium text-tinta-suave">Todavía no cargaste ningún cliente</p>
      <p class="text-sm text-tinta-tenue">Usa el botón "Nuevo" para agregar el primero</p>
    </div>
    <div v-else-if="!filteredClients.length" class="flex flex-col items-center justify-center gap-2 p-10">
      <SearchMinus class="text-tinta-suave" :size="40" />
      <p class="font-medium text-tinta-suave">Ningún cliente coincide con la búsqueda</p>
    </div>

    <div v-else class="grid grid-cols-1 gap-2 transition-opacity sm:grid-cols-2 lg:grid-cols-3" :class="{ 'opacity-60': clientesStore.loading }">
      <ClienteCard v-for="client in filteredClients" :key="client.id" :cliente="client" @editar="openEditClient" @eliminar="confirmDelete" />
    </div>

    <NewClientDialog v-model:visible="showClientDialog" :client="editingClient" />
  </div>
</template>

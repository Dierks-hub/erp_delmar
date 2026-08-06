<script setup>
import { computed, onMounted, ref } from 'vue'
import { Search, EllipsisV, Box } from '@primeicons/vue'
import { push } from 'notivue'
import { useClientesStore } from '@/stores/clientes'
import { useAppConfirm } from '@/composables/useConfirmDialog'
import { useAbrirNuevo } from '@/composables/useAbrirNuevo'
import NewClientDialog from './NewClientDialog.vue'

const clientesStore = useClientesStore()
const confirm = useAppConfirm()
const searchQuery = ref('')
const showClientDialog = ref(false)
const editingClient = ref(null)

useAbrirNuevo(openNewClient)

const menuRefs = ref({})

function menuItems(client) {
  return [
    {
      label: 'Editar',
      command: () => {
        editingClient.value = client
        showClientDialog.value = true
      },
    },
    {
      label: 'Eliminar',
      command: () => confirmDelete(client),
    },
  ]
}

function confirmDelete(client) {
  confirm.ask({
    header: 'Eliminar cliente',
    severity: 'danger',
    confirmar: 'Sí, eliminar el cliente',
    cancelar: 'No, mantenerlo',
    message: `¿Seguro que quieres eliminar a "${client.nombre}"? Esta acción no se puede deshacer.`,
    accept: async () => {
      try {
        await clientesStore.deleteCliente(client.id)
        push.success('Cliente eliminado.')
      } catch (e) {
        push.error(e.response?.data?.message ?? 'No se pudo eliminar el cliente.')
      }
    },
  })
}

function openNewClient() {
  editingClient.value = null
  showClientDialog.value = true
}

function toggleMenu(event, clientId) {
  menuRefs.value[clientId]?.toggle(event)
}

const filteredClients = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return clientesStore.clientes
  return clientesStore.clientes.filter((client) => client.nombre.toLowerCase().includes(query))
})

onMounted(() => {
  clientesStore.fetchClientes()
})
</script>

<template>
  <div class="flex flex-col gap-4">
    <IconField>
      <InputIcon>
        <Search :size="16" />
      </InputIcon>
      <InputText class="py-2! rounded-2xl!" v-model="searchQuery" placeholder="Buscar cliente..." fluid />
    </IconField>

    <p v-if="clientesStore.error" class="text-red-600">No se pudieron cargar los clientes.</p>
    <p v-else-if="clientesStore.loading" class="text-gray-500">Cargando clientes...</p>
    <div v-else-if="!clientesStore.clientes.length" class="flex flex-col items-center justify-center gap-2 p-10">
      <Box class="text-gray-500" :size="40" />
      <p class="font-medium text-gray-500">Todavía no cargaste ningún cliente</p>
      <p class="text-sm text-gray-400">Usa el botón "+" para agregar el primero</p>
    </div>

    <div class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
      <Card v-for="client in filteredClients" :key="client.id" class="relative rounded-3xl!">
        <template #content>
          <div class="flex items-center gap-2">
            <Avatar :label="client.nombre.charAt(0)" shape="circle" size="large" class="bg-u-primary-900 text-white" />
            <div class="flex flex-1 flex-col">
              <div class="flex items-center justify-between gap-2">
                <span class="text-sm font-extrabold">{{ client.nombre }}</span>
                <Button severity="secondary" variant="text" aria-label="Más opciones" rounded @click="toggleMenu($event, client.id)">
                  <EllipsisV :size="16" />
                </Button>
              </div>
              <span v-if="client.email" class="text-xs text-gray-500">{{ client.email }}</span>
              <span v-if="client.telefono" class="text-xs text-gray-500">{{ client.telefono }}</span>
            </div>
          </div>
          <Menu :ref="(el) => (menuRefs[client.id] = el)" :model="menuItems(client)" popup class="w-auto" />
        </template>
      </Card>
    </div>

    <NewClientDialog v-model:visible="showClientDialog" :client="editingClient" />
  </div>
</template>

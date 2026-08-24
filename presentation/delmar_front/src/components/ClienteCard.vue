<script setup>
import { computed, ref } from 'vue'
import { EllipsisV, Eye } from '@primeicons/vue'

const props = defineProps({
  cliente: {
    type: Object,
    required: true,
  },
  // Fuera del listado de clientes la card es sólo informativa: en el detalle de
  // un pedido no se edita ni se elimina al cliente desde ahí.
  acciones: {
    type: Boolean,
    default: true,
  },
  // El ojo lo pide la vista que lo necesita; en el listado no tiene sentido,
  // porque ya estás mirando al cliente.
  ver: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['editar', 'eliminar', 'ver'])

const menu = ref(null)

const items = [
  { label: 'Editar', command: () => emit('editar', props.cliente) },
  { label: 'Eliminar', command: () => emit('eliminar', props.cliente) },
]

// El nombre lo escribe el usuario, así que puede venir con espacios adelante.
const inicial = computed(() => props.cliente.nombre?.trim().charAt(0).toUpperCase() || '?')

// Mail y teléfono en un solo renglón: así la fila mide dos líneas, igual que la
// de insumos, y el contacto se lee como un dato de apoyo y no como dos datos.
const contacto = computed(() => [props.cliente.email, props.cliente.telefono].filter(Boolean).join(' · ') || 'Sin contacto')
</script>

<template>
  <!-- El padding del body de Card viene en 1.25rem y es la mitad del alto de la
       fila; se baja por pt porque no es una clase del root. -->
  <Card class="rounded-3xl! shadow-sm!" :pt="{ body: { class: 'px-3! py-2!' } }">
    <template #content>
      <!-- min-h-10 en todas las cards de lista: es lo que las deja del mismo
           alto aunque una traiga ícono, otra avatar y otra sólo texto. -->
      <div class="flex min-h-10 items-center gap-2">
        <!-- 10%: el casi negro entra por el avatar, que es lo que distingue a
             un cliente de otro en una lista de nombres parecidos. -->
        <!-- Invertido respecto a la card: la inicial toma el color del texto y
             la letra el de la superficie, así el avatar destaca en los dos
             temas sin fijar un negro. -->
        <Avatar :label="inicial" shape="circle" class="h-10! w-10! shrink-0 bg-tinta! text-sm! text-superficie!" />

        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-tinta">{{ cliente.nombre }}</p>
          <p class="truncate text-xs text-tinta-suave">{{ contacto }}</p>
        </div>

        <!-- Botones propios y no los de PrimeVue: los suyos traen un padding
             que vuelve a estirar la altura de la fila. -->
        <button v-if="ver" type="button" class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-tinta-suave transition-colors hover:bg-tinta/10" :aria-label="`Ver a ${cliente.nombre}`" @click="emit('ver', cliente)">
          <Eye :size="18" />
        </button>

        <button
          v-if="acciones"
          type="button"
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-tinta-suave transition-colors hover:bg-tinta/10"
          :aria-label="`Opciones de ${cliente.nombre}`"
          @click="menu.toggle($event)"
        >
          <EllipsisV :size="14" />
        </button>
      </div>
      <Menu v-if="acciones" ref="menu" :model="items" popup class="w-auto rounded-2xl!" />
    </template>
  </Card>
</template>

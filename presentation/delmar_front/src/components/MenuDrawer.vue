<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, ChevronRight, Moon, Sun, SignOut } from '@primeicons/vue'
import Icon from '@/assets/icon/Icons.vue'
import { useTema } from '@/composables/useTema'
import { useAuthStore } from '@/stores/auth'

const visible = defineModel('visible', { type: Boolean, default: false })

const { esOscuro, alternar } = useTema()
const auth = useAuthStore()
const router = useRouter()

async function salir() {
  await auth.logout()
  visible.value = false
  router.replace({ name: 'login' })
}

const nombreUsuario = computed(() => auth.usuario?.nombre ?? 'Sin sesión')

// Las iniciales hacen de avatar mientras no haya foto de perfil en la ficha.
const iniciales = computed(() =>
  nombreUsuario.value
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join(''),
)

// Las secciones salen de `meta.grupo`, así que agregar una es cuestión de
// nombrarla en la ruta. El orden es el de aparición en el router.
const grupos = computed(() => {
  const porGrupo = new Map()

  for (const ruta of router.getRoutes()) {
    if (ruta.meta.drawer !== true) continue
    const nombre = ruta.meta.grupo ?? 'General'
    if (!porGrupo.has(nombre)) porGrupo.set(nombre, [])
    porGrupo.get(nombre).push(ruta)
  }

  return [...porGrupo].map(([nombre, rutas]) => ({ nombre, rutas }))
})
</script>

<template>
  <!-- El drawer usa el fondo de página y no la superficie: adentro las
       tarjetas son las que llevan la superficie, y necesitan despegarse. -->
  <Drawer v-model:visible="visible" position="right" :showCloseIcon="false" class="w-full! bg-fondo!" :pt="{ header: { class: 'p-0!' }, content: { class: 'flex! h-full! flex-col! p-4!' } }">
    <template #header>
      <div class="flex w-full items-center justify-start h-20 px-4">
        <Button class="text-tinta! transition-colors" aria-label="Cerrar menú" @click="visible = false" text>
          <ArrowLeft :size="20" />
        </Button>
      </div>
    </template>

    <section class="mb-4 flex items-center gap-3 rounded-2xl bg-superficie px-4 py-3">
      <Avatar :label="iniciales" shape="circle" size="large" class="shrink-0 font-semibold!" />
      <div class="flex min-w-0 flex-1 flex-col">
        <p class="truncate font-medium text-tinta">{{ nombreUsuario }}</p>
        <p v-if="auth.usuario?.email" class="truncate text-sm text-tinta-suave">{{ auth.usuario.email }}</p>
      </div>
    </section>

    <nav class="flex flex-col gap-3">
      <section v-for="grupo in grupos" :key="grupo.nombre" class="flex flex-col gap-1">
        <h2 class="px-3 pb-1 text-sm font-medium text-tinta-suave">{{ grupo.nombre }}</h2>
        <div class="bg-superficie rounded-2xl py-2">
          <RouterLink v-for="ruta in grupo.rutas" :key="ruta.name" :to="{ name: ruta.name }" class="flex items-center gap-3 py-1 px-4 text-tinta hover:bg-tinta/5 border-b border-borde last:border-0" @click="visible = false">
            <Icon :name="ruta.meta.icon" size="24px" />
            <span class="min-w-0 flex-1 truncate font-mediump font-medium">{{ ruta.meta.label }}</span>
            <ChevronRight class="shrink-0 text-tinta-tenue" :size="20" />
          </RouterLink>
        </div>
      </section>
    </nav>

    <div class="mt-auto flex flex-col gap-3 pt-6">
      <section class="flex flex-col gap-1">
        <h2 class="px-3 pb-1 text-sm font-medium text-tinta-suave">Preferencias</h2>
        <div class="bg-superficie rounded-2xl py-2">
          <div class="flex items-center gap-3 px-4 py-1">
            <component :is="esOscuro ? Moon : Sun" class="shrink-0 text-tinta-suave" :size="24" />
            <label class="min-w-0 flex-1 truncate font-medium text-tinta" for="tema-oscuro">Modo oscuro</label>
            <ToggleSwitch inputId="tema-oscuro" :modelValue="esOscuro" @update:modelValue="alternar" />
          </div>
        </div>
      </section>

      <button type="button" class="flex w-full items-center gap-3 rounded-2xl bg-superficie px-4 py-3 text-u-danger-600 transition-colors hover:bg-u-danger-500/10 dark:text-u-danger-400" @click="salir">
        <SignOut :size="20" class="shrink-0" />
        <span class="min-w-0 flex-1 truncate text-left font-medium">Cerrar sesión</span>
      </button>
    </div>
  </Drawer>
</template>

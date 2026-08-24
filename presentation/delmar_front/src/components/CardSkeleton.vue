<script setup>
defineProps({
  cantidad: {
    type: Number,
    default: 6,
  },
  // Las cards con ícono o avatar a la izquierda reservan ese cuadrado; las de
  // sólo texto, no.
  conIcono: {
    type: Boolean,
    default: false,
  },
  // Cuadrado redondeado para cajas y recetas; círculo para el avatar de los
  // clientes.
  iconoCircular: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <!-- Sin contenedor propio: se renderizan como hermanas para que hereden la
       grilla de quien las use, que cambia según la página. -->
  <Card v-for="n in cantidad" :key="n" class="rounded-2xl! shadow-sm!" :pt="{ body: { class: 'px-3! py-2!' } }">
    <template #content>
      <!-- Mismo min-h-10 que las cards reales: es lo que evita que la lista
           salte de alto cuando llegan los datos. -->
      <div class="flex min-h-10 items-center gap-2">
        <Skeleton v-if="conIcono" :shape="iconoCircular ? 'circle' : 'square'" size="2.5rem" borderRadius="1rem" class="shrink-0" />

        <div class="flex min-w-0 flex-1 flex-col gap-1.5">
          <Skeleton width="60%" height="0.9rem" />
          <Skeleton width="40%" height="0.75rem" />
        </div>

        <Skeleton width="3rem" height="0.9rem" class="shrink-0" />
      </div>
    </template>
  </Card>
</template>

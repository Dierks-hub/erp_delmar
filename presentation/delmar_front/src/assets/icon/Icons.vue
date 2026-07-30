<script setup>
const modules = import.meta.glob('./svg/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const fillModules = import.meta.glob('./svg_fill/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})

function toMap(modules, suffix = '') {
  return Object.fromEntries(
    Object.entries(modules).map(([path, raw]) => [
      path
        .match(/\/([^/]+)\.svg$/)[1]
        .replace(new RegExp(`${suffix}$`), ''),
      raw.replace('fill="#1f1f1f"', 'fill="currentColor"'),
    ]),
  )
}

const icons = toMap(modules)
const filledIcons = toMap(fillModules, '_fill')

defineProps({
  name: {
    type: String,
    required: true,
  },
  size: {
    type: String,
    default: '24px',
  },
  color: {
    type: String,
    default: 'currentColor',
  },
  filled: {
    type: Boolean,
    default: false,
  },
})

function resolveIcon(name, filled) {
  return (filled && filledIcons[name]) || icons[name]
}
</script>

<template>
  <span
    class="icon"
    :style="{ width: size, height: size, color }"
    v-html="resolveIcon(name, filled)"
  />
</template>

<style scoped>
.icon {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
}

.icon :deep(svg) {
  width: 100%;
  height: 100%;
}
</style>

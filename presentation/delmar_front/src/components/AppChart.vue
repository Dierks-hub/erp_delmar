<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Chart from 'chart.js/auto'

const props = defineProps({
  type: {
    type: String,
    required: true,
  },
  data: {
    type: Object,
    required: true,
  },
  options: {
    type: Object,
    default: () => ({}),
  },
  plugins: {
    type: Array,
    default: () => [],
  },
})

const canvas = ref(null)
let chart = null

onMounted(() => {
  chart = new Chart(canvas.value, {
    type: props.type,
    data: props.data,
    options: props.options,
    plugins: props.plugins,
  })
})


watch(
  () => [props.data, props.options],
  () => {
    if (!chart) return
    chart.data = props.data
    chart.options = props.options
    chart.update()
  },
  { deep: true },
)

onBeforeUnmount(() => {
  chart?.destroy()
  chart = null
})

</script>

<template>
  <div class="relative h-full w-full">
    <canvas ref="canvas"></canvas>
  </div>
</template>

<script setup>
import PrimeConfirmDialog from 'primevue/confirmdialog'
import { Check, Times, QuestionCircle, ExclamationTriangle } from '@primeicons/vue'

const props = defineProps({
  group: { type: String, default: 'app-confirm' },
  width: { type: String, default: '30rem' },
  maxWidth: { type: String, default: '90vw' },
})

const defaultAcceptProps = {
  label: 'Confirmar',
  severity: 'danger',
}

const defaultRejectProps = {
  label: 'Cancelar',
  severity: 'secondary',
  variant: 'outlined',
}

const acceptPropsFor = (message) => ({ ...defaultAcceptProps, ...(message?.acceptProps || {}) })
const rejectPropsFor = (message) => ({ ...defaultRejectProps, ...(message?.rejectProps || {}) })

const hasReject = (message) => message?.rejectProps !== null
const isDanger = (message) => message?.severity === 'danger'
const isWarn = (message) => message?.severity === 'warn'

const iconFor = (message) => message?.icon || (isDanger(message) || isWarn(message) ? ExclamationTriangle : QuestionCircle)

const iconClassFor = (message) => {
  if (isDanger(message)) return 'text-u-danger-500'
  if (isWarn(message)) return 'text-u-warn-500'
  return 'text-tinta'
}
</script>

<template>
  <PrimeConfirmDialog :group="group" :style="{ width, maxWidth }">
    <template #container="{ message, acceptCallback, rejectCallback }">
      <div class="flex flex-col items-center w-full gap-4 pt-4 px-4">
        <div class="flex items-center justify-center p-3" :class="iconClassFor(message)">
          <component :is="iconFor(message)" :size="90" />
        </div>

        <span class="font-bold text-2xl">{{ message.header }}</span>
        <p class="text-center text-sm">{{ message.message }}</p>
      </div>

      <div class="flex items-stretch justify-center gap-2 mt-2 p-4 *:flex-1">
        <Button v-bind="acceptPropsFor(message)" rounded @click="acceptCallback">
          <Check v-if="hasReject(message)" :size="14" />
          {{ acceptPropsFor(message).label }}
        </Button>
        <Button v-if="hasReject(message)" v-bind="rejectPropsFor(message)" rounded @click="rejectCallback">
          <Times :size="14" />
          {{ rejectPropsFor(message).label }}
        </Button>
      </div>
    </template>
  </PrimeConfirmDialog>
</template>

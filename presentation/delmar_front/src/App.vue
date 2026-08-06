<script setup>
import { RouterView } from 'vue-router'
import { Notivue, Notification, NotificationProgress } from 'notivue'

import PreventLayout from '@/layouts/PreventLayout.vue'
import AppConfirmDialog from '@/components/AppConfirmDialog.vue'
</script>

<template>
  <Notivue v-slot="item">
    <Notification :item="item" />
    <NotificationProgress :item="item" />
  </Notivue>

  <AppConfirmDialog />

  <PreventLayout>
    <RouterView />
  </PreventLayout>
</template>

<style scoped></style>

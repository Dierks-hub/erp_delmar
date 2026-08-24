<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import z from 'zod'

import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const errorLogin = ref(null)

const resolver = zodResolver(
  z.object({
    email: z.string().trim().min(1, 'Escribe tu correo').email('Ese correo no parece válido'),
    password: z.string().min(1, 'Escribe tu contraseña'),
  }),
)

async function onSubmit({ valid, values }) {
  if (!valid) return

  errorLogin.value = null

  try {
    await auth.login({ email: values.email.trim(), password: values.password })
    router.replace(route.query.volverA ?? { name: 'inicio' })
  } catch (e) {
    errorLogin.value = e.response?.data?.message ?? 'No se pudo iniciar sesión'
  }
}
const initialValues = {
  email: '',
  password: '',
}
</script>

<template>
  <div class="flex min-h-dvh items-start justify-center bg-fondo px-4 py-10">
    <div class="w-full max-w-md">
      <div class="mb-6 flex flex-col gap-2 pl-4">
        <h1 class="font-title-poppins text-3xl font-semibold text-tinta">Bienvenid@</h1>
        <p class="text-sm text-tinta-suave underline">Inicia sesión para comenzar a gestionar tu empresa.</p>
      </div>

      <Form :resolver="resolver" v-slot="$form" class="flex flex-col gap-5 px-4" @submit="onSubmit" :initialValues="initialValues">
        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium text-tinta" for="email">Correo</label>
          <InputText id="email" name="email" type="email" size="large" class="rounded-3xl! py-3! px-4!" placeholder="tucorreo@delmar.com" autocomplete="username" :invalid="$form.email?.invalid" fluid />
          <Transition>
            <Message v-if="$form.email?.invalid" severity="error" variant="simple" size="small">
              {{ $form.email.error?.message }}
            </Message>
          </Transition>
        </div>

        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium text-tinta" for="password">Contraseña</label>
          <Password inputId="password" name="password" size="large" inputClass="rounded-3xl! py-3! px-4!" placeholder="Tu contraseña" :feedback="false" toggleMask autocomplete="current-password" :invalid="$form.password?.invalid" fluid />
          <Transition>
            <Message v-if="$form.password?.invalid" severity="error" variant="simple" size="small">
              {{ $form.password.error?.message }}
            </Message>
          </Transition>
        </div>

        <Transition>
          <p v-if="errorLogin" class="text-sm text-u-danger-500">{{ errorLogin }}</p>
        </Transition>

        <Button type="submit" size="large" class="mt-1 rounded-3xl! py-3!" :loading="auth.entrando" label="Entrar" fluid />
      </Form>
    </div>
  </div>
</template>

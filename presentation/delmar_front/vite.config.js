import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

import Components from 'unplugin-vue-components/vite'
// import vueDevTools from 'vite-plugin-vue-devtools'

import tailwindcss from '@tailwindcss/vite'
import { PrimeVueResolver } from '@primevue/auto-import-resolver'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    Components({
      resolvers: [PrimeVueResolver()],
    }),

    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'ERP Delmar',
        short_name: 'Delmar',
        description: 'Pedidos, recetas e inventario de Delmar',
        lang: 'es-CL',
        theme_color: '#1E3FC2', // --color-cobalt-blue
        background_color: '#F1F3F4', // --color-base-light
        display: 'standalone', // Hace que se abra en su propia ventana sin barra de navegador
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            // Sin un ícono maskable, Android encierra el logo en un círculo
            // blanco en vez de dejarlo a sangre.
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  server: {
    proxy: {
      '/api': {
        target: 'https://delmar.freaky.cl',
        changeOrigin: true,
        secure: true,
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    outDir: '../dist',
    // outDir queda fuera de la raíz del proyecto, así que Vite no lo limpia por
    // su cuenta. Sin esto se acumulan los chunks de cada build y el service
    // worker termina precacheando todos los muertos.
    emptyOutDir: true,
  },
})

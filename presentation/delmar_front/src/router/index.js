import { createRouter, createWebHistory } from 'vue-router'

import MainLayout from '@/layouts/MainLayout.vue'
import AuthLayout from '@/layouts/AuthLayout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/auth',
      component: AuthLayout,
      children: [
        {
          path: 'login',
          name: 'login',
          component: () => import('@/pages/auth/LoginPage.vue'),
          meta: { guestOnly: true },
        },
      ],
    },
    {
      path: '/',
      component: MainLayout,
      children: [
        {
          path: 'inicio',
          name: 'inicio',
          component: () => import('@/pages/inicio/InicioPage.vue'),
          meta: { label: 'Inicio', icon: 'home', sidebar: true, order: 1 },
        },
        {
          path: 'productos',
          name: 'products',
          component: () => import('@/pages/products/ProductPage.vue'),
          meta: { label: 'Insumos', icon: 'egg', drawer: true },
        },
        {
          path: 'pedidos',
          name: 'pedidos',
          component: () => import('@/pages/orders/PedidosPage.vue'),
          meta: { label: 'Pedidos', icon: 'receipt_long', sidebar: true, order: 2 },
        },
        {
          path: 'stock',
          name: 'stock',
          component: () => import('@/pages/stock/StockPage.vue'),
          meta: { label: 'Stock', icon: 'inventory', drawer: true },
        },
        {
          path: 'stock/:id',
          name: 'caja-detalle',
          component: () => import('@/pages/stock/CajaDetallePage.vue'),
          // `back` marca la vista como interna y da el listado al que volver si
          // se entró directo por URL (link compartido, refresh en la PWA).
          meta: { label: 'Detalle de caja', back: 'stock' },
        },

        {
          path: 'recetas',
          name: 'recetas',
          component: () => import('@/pages/recipes/RecetaPage.vue'),
          meta: { label: 'Recetas', icon: 'chef_hat', sidebar: true, order: 3 },
        },
        {
          path: 'recetas/:id',
          name: 'receta-detalle',
          component: () => import('@/pages/recipes/RecetaDetallePage.vue'),
          meta: { label: 'Detalle de receta', back: 'recetas' },
        },
        {
          path: 'clientes',
          name: 'clientes',
          component: () => import('@/pages/clients/ClientesPage.vue'),
          meta: { label: 'Clientes', icon: 'person_search', drawer: true },
        },
      ],
    },
  ],
})

export default router

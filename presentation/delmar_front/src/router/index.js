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
          meta: { label: 'Inicio', icon: 'home', sidebar: true, order: 1},
        },
        {
          path: 'productos',
          name: 'products',
          component: () => import('@/pages/products/ProductPage.vue'),
          meta: { label: 'Productos', icon: 'box', sidebar: true, order: 2 },
        },
                {
          path: 'nuevo-pedido',
          name: 'nuevo-pedido',
          component: () => import('@/pages/orders/NuevoPedidoPage.vue'),
          meta: { label: 'Nuevo pedido', icon: 'add', sidebar: true, featured: true, order: 3 },
        },
        {
          path: 'stock',
          name: 'stock',
          component: () => import('@/pages/stock/StockPage.vue'),
          meta: { label: 'Stock', icon: 'inventory', sidebar: true, order: 4 },
        },

        {
          path: 'clientes',
          name: 'clientes',
          component: () => import('@/pages/clients/ClientesPage.vue'),
          meta: { label: 'Clientes', icon: 'person_search', sidebar: true, order: 5 },
        },
      ],
    },
  ],
})

export default router

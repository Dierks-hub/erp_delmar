import { createRouter, createWebHistory } from 'vue-router'

import MainLayout from '@/layouts/MainLayout.vue'


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      component: MainLayout,
      children: [
        {
          path: 'productos',
          name: 'products',
          component: () => import('@/pages/products/ProductPage.vue'),
          meta: {label: 'Productos'}
        }
      ]      
    }
  ],
})

export default routerss

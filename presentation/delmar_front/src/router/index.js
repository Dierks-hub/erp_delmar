import { createRouter, createWebHistory } from 'vue-router'

import { useAuthStore } from '@/stores/auth'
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
      // Sin esto la raíz monta el layout con el RouterView vacío: se ve la barra
      // y nada más. La PWA abre en '/', así que es el caso normal, no el raro.
      redirect: { name: 'inicio' },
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
          meta: { label: 'Insumos', icon: 'egg', drawer: true, grupo: 'Inventario' },
        },
        {
          path: 'pedidos',
          name: 'pedidos',
          component: () => import('@/pages/orders/PedidosPage.vue'),
          meta: { label: 'Pedidos', icon: 'receipt_long', drawer: true, grupo: 'Ventas' },
        },
        {
          path: 'pedidos/:id',
          name: 'pedido-detalle',
          component: () => import('@/pages/orders/PedidoDetallePage.vue'),
          meta: { label: 'Detalle de pedido', back: 'pedidos' },
        },
        {
          path: 'stock',
          name: 'stock',
          component: () => import('@/pages/stock/StockPage.vue'),
          meta: { label: 'Stock', icon: 'inventory', drawer: true, grupo: 'Inventario' },
        },
        {
          path: 'compras',
          name: 'compras',
          component: () => import('@/pages/purchases/ComprasPage.vue'),
          meta: { label: 'Compras', icon: 'box_add', sidebar: true, order: 2 },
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
          meta: { label: 'Recetas', icon: 'chef_hat', drawer: true, grupo: 'Cocina' },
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
          meta: { label: 'Clientes', icon: 'person_search', drawer: true, grupo: 'Ventas' },
        },
      ],
    },
    // Cualquier ruta desconocida vuelve al inicio en vez de dejar la pantalla en
    // blanco: pasa al refrescar la PWA sobre una URL vieja o mal escrita.
    {
      path: '/:rutaInexistente(.*)*',
      redirect: { name: 'inicio' },
    },
  ],
})

// La sesión vive en una cookie httpOnly, así que el front no puede leerla: la
// única forma de saber si sigue viva es preguntándole al backend. Se hace una
// vez, antes de la primera navegación.
router.beforeEach(async (to) => {
  const auth = useAuthStore()

  if (!auth.sesionVerificada) await auth.verificarSesion()

  if (to.meta.guestOnly) {
    return auth.autenticado ? { name: 'inicio' } : true
  }

  if (!auth.autenticado) {
    // `volverA` guarda a dónde iba para retomarlo después de entrar: si abrió
    // el enlace de un pedido, que termine en ese pedido y no en el inicio.
    return { name: 'login', query: { volverA: to.fullPath } }
  }

  return true
})

export default router

import { createRouter, createWebHistory } from 'vue-router'
import HomePrincipal from '../views/HomePrincipal.vue'
import Login from '../views/Login.vue'
import Upload from '../views/Upload.vue'
import Cadastro from '../views/Cadastro.vue'
import Dashboard from '../views/Dashboard.vue'
import Relatorios from '../views/Relatorios.vue'
import AprovacaoCadastros from '../views/AprovacaoCadastros.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomePrincipal },
    { path: '/login', name: 'login', component: Login },
    { path: '/cadastro', name: 'cadastro', component: Cadastro },
    { path: '/upload', name: 'upload', component: Upload, meta: { exigeLogin: true } },
    { path: '/dashboard', name: 'dashboard', component: Dashboard, meta: { exigeLogin: true } },
    { path: '/relatorios', name: 'relatorios', component: Relatorios, meta: { exigeLogin: true } },
    {
      path: '/admin/cadastros',
      name: 'admin-cadastros',
      component: AprovacaoCadastros,
      meta: { exigeLogin: true, exigeAdmin: true }
    }
  ]
})

router.beforeEach((to) => {
  const token = localStorage.getItem('token')

  let usuario = null
  try {
    usuario = JSON.parse(localStorage.getItem('usuario') || 'null')
  } catch {
    usuario = null
  }
  const ehAdmin = String(usuario?.perfil || '').toUpperCase().includes('ADMIN')

  if (to.meta.exigeLogin && !token) return '/login'
  if (to.meta.exigeAdmin && !ehAdmin) return '/dashboard'
})

export default router
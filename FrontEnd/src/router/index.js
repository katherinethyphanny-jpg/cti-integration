import { createRouter, createWebHistory } from 'vue-router'
import HomePrincipal from '../views/HomePrincipal.vue'
import Login from '../views/Login.vue'
import Upload from '../views/Upload.vue'
import Cadastro from '../views/Cadastro.vue'
import Dashboard from '../views/Dashboard.vue'
import Relatorios from '../views/Relatorios.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomePrincipal },
    { path: '/login', name: 'login', component: Login },
    { path: '/upload', name: 'upload', component: Upload },
    { path: '/cadastro', name: 'cadastro', component: Cadastro },
    { path: '/dashboard', name: 'dashboard', component: Dashboard },
    { path: '/relatorios', name: 'relatorios', component: Relatorios }
  ]
})

export default router
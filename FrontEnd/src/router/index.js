import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: (to, _from, salvo) => salvo ?? (to.hash ? { el: to.hash, behavior: "smooth" } : { top: 0 }),
  routes: [
    { path: "/", name: "home", component: () => import("@/views/HomePrincipal.vue"), meta: { titulo: "Início" } },
    { path: "/login", name: "login", component: () => import("@/views/Login.vue"), meta: { titulo: "Entrar", soVisitante: true } },
    { path: "/cadastro", name: "cadastro", component: () => import("@/views/Cadastro.vue"), meta: { titulo: "Criar conta", soVisitante: true } },
    { path: "/upload", name: "upload", component: () => import("@/views/Upload.vue"), meta: { titulo: "Importar planilha", exigeLogin: true } },
    { path: "/dashboard", name: "dashboard", component: () => import("@/views/Dashboard.vue"), meta: { titulo: "Dashboard", exigeLogin: true } },
    { path: "/relatorios", name: "relatorios", component: () => import("@/views/Relatorios.vue"), meta: { titulo: "Relatórios", exigeLogin: true } },
    {
      path: "/admin/cadastros",
      name: "admin-cadastros",
      component: () => import("@/views/AprovacaoCadastros.vue"),
      meta: { titulo: "Aprovar cadastros", exigeLogin: true, exigeAdmin: true },
    },
    { path: "/:caminho(.*)*", name: "nao-encontrado", component: () => import("@/views/NaoEncontrado.vue"), meta: { titulo: "Página não encontrada" } },
  ],
});

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.meta.exigeLogin && !auth.estaLogado) {
    if (auth.token) auth.sair(); // token expirado
    return { name: "login", query: { voltar: to.fullPath } };
  }
  if (to.meta.exigeAdmin && !auth.ehAdmin) return { name: "dashboard" };
  if (to.meta.soVisitante && auth.estaLogado) return { name: "dashboard" };
});

router.afterEach((to) => {
  document.title = to.meta.titulo ? `${to.meta.titulo} · Insights Estratégicos` : "Insights Estratégicos";
});

export default router;

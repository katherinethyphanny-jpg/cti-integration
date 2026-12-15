<script setup>
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { useDashboardStore } from "@/stores/dashboard";
import { useUploadStore } from "@/stores/upload";
import AppLogo from "./AppLogo.vue";

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();
const aberto = ref(false);

watch(() => route.fullPath, () => (aberto.value = false));

const links = computed(() => {
  if (!auth.estaLogado) {
    return [
      { para: "/", texto: "Início" },
      { para: "/#projeto", texto: "Projeto" },
      { para: "/#analises", texto: "Análises" },
    ];
  }
  return [
    { para: "/upload", texto: "Importar planilha" },
    { para: "/dashboard", texto: "Dashboard" },
    { para: "/relatorios", texto: "Relatórios" },
    ...(auth.ehAdmin ? [{ para: "/admin/cadastros", texto: "Aprovar cadastros" }] : []),
  ];
});

function ativo(para) {
  return !para.includes("#") && route.path === para;
}

function sair() {
  auth.sair();
  useDashboardStore().resetar();
  useUploadStore().limpar();
  router.push("/login");
}
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
    <nav class="container-app flex h-16 items-center justify-between gap-4 sm:h-20" aria-label="Principal">
      <AppLogo />

      <!-- Desktop -->
      <div class="hidden items-center gap-1 text-sm lg:flex">
        <RouterLink
          v-for="link in links"
          :key="link.para"
          :to="link.para"
          class="rounded-lg px-3 py-2 transition"
          :class="ativo(link.para) ? 'font-semibold text-orange-600' : 'text-slate-600 hover:text-orange-500'"
        >
          {{ link.texto }}
        </RouterLink>

        <template v-if="auth.estaLogado">
          <span class="mx-2 h-6 w-px bg-slate-200"></span>
          <span class="max-w-[10rem] truncate text-slate-500" :title="auth.usuario?.email">Olá, {{ auth.primeiroNome }}</span>
          <button type="button" class="ml-2 rounded-lg border border-slate-200 px-4 py-2 font-medium text-slate-700 transition hover:border-orange-300 hover:text-orange-600" @click="sair">
            Sair
          </button>
        </template>
        <RouterLink v-else to="/login" class="btn-primario ml-2 !py-2">Entrar</RouterLink>
      </div>

      <!-- Botão do menu mobile -->
      <button
        type="button"
        class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden"
        :aria-expanded="aberto"
        aria-controls="menu-mobile"
        :aria-label="aberto ? 'Fechar menu' : 'Abrir menu'"
        @click="aberto = !aberto"
      >
        <svg v-if="!aberto" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16" /></svg>
        <svg v-else class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </nav>

    <!-- Menu mobile -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="-translate-y-2 opacity-0"
      leave-active-class="transition duration-100 ease-in"
      leave-to-class="-translate-y-2 opacity-0"
    >
      <div v-if="aberto" id="menu-mobile" class="border-t border-slate-100 bg-white shadow-sm lg:hidden">
        <div class="container-app flex flex-col gap-1 py-3 text-sm">
          <p v-if="auth.estaLogado" class="px-3 pb-2 text-xs text-slate-500">
            Conectado como <strong class="text-slate-700">{{ auth.usuario?.nome }}</strong>
          </p>
          <RouterLink
            v-for="link in links"
            :key="link.para"
            :to="link.para"
            class="rounded-lg px-3 py-3"
            :class="ativo(link.para) ? 'bg-orange-50 font-semibold text-orange-600' : 'text-slate-700 hover:bg-slate-50'"
          >
            {{ link.texto }}
          </RouterLink>
          <button v-if="auth.estaLogado" type="button" class="btn-secundario mt-2 w-full" @click="sair">Sair</button>
          <RouterLink v-else to="/login" class="btn-primario mt-2 w-full">Entrar</RouterLink>
        </div>
      </div>
    </Transition>
  </header>
</template>

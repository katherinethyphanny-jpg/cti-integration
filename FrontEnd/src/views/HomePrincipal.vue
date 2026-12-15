<script setup>
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();

const cards = [
  { titulo: "Clientes", texto: "Analise o perfil e os segmentos da carteira de clientes." },
  { titulo: "Serviços", texto: "Identifique os serviços mais contratados e oportunidades." },
  { titulo: "Insights", texto: "Encontre padrões que apoiem decisões estratégicas." },
];
</script>

<template>
  <section class="container-app flex min-h-[calc(100dvh-8rem)] items-center justify-center py-12 sm:py-16">
    <div class="w-full max-w-4xl text-center">
      <span class="badge px-4 py-2 text-sm">Projeto Integrador 2026</span>

      <h1 class="mt-7 text-4xl font-bold leading-tight text-slate-900 sm:text-5xl md:text-6xl">
        Análise de Dados
        <span class="block text-orange-500">Comerciais</span>
      </h1>

      <p class="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-500 md:text-lg">
        Transformando dados em insights estratégicos para apoiar decisões mais inteligentes e identificar novas oportunidades.
      </p>

      <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <RouterLink :to="auth.estaLogado ? '/dashboard' : '/login'" class="btn-primario px-7 py-3.5">
          {{ auth.estaLogado ? "Ir para o dashboard" : "Começar análise" }}
        </RouterLink>
        <RouterLink v-if="!auth.estaLogado" to="/cadastro" class="btn-secundario px-7 py-3.5">Criar conta</RouterLink>
      </div>

      <div id="analises" class="mt-14 grid scroll-mt-24 gap-4 sm:mt-16 sm:grid-cols-2 sm:gap-5 md:grid-cols-3">
        <div
          v-for="card in cards"
          :key="card.titulo"
          class="rounded-xl border border-slate-200 bg-white p-6 text-left transition hover:-translate-y-1 hover:shadow-lg"
        >
          <div class="mb-5 h-1 w-10 rounded-full bg-orange-400"></div>
          <h2 class="text-lg font-semibold text-slate-800">{{ card.titulo }}</h2>
          <p class="mt-2 text-sm leading-6 text-slate-500">{{ card.texto }}</p>
        </div>
      </div>
    </div>
  </section>

  <section id="projeto" class="scroll-mt-20 border-t border-slate-100 bg-slate-50 py-14 sm:py-16">
    <div class="container-app max-w-4xl text-center">
      <h2 class="text-2xl font-bold text-slate-900">Sobre o projeto</h2>
      <p class="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-500">
        O projeto tem como objetivo organizar, tratar e analisar dados comerciais para identificar padrões,
        oportunidades e informações que auxiliem na tomada de decisões.
      </p>
    </div>
  </section>
</template>

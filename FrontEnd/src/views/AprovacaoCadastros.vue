<script setup>
import { onMounted, ref } from "vue";
import { useAdminStore } from "@/stores/admin";
import { data } from "@/utils/formatacao";
import PageHeader from "@/components/PageHeader.vue";
import AlertMessage from "@/components/AlertMessage.vue";
import EmptyState from "@/components/EmptyState.vue";
import LoadingSpinner from "@/components/LoadingSpinner.vue";

const store = useAdminStore();
const paraRecusar = ref(null);

onMounted(() => store.carregar());

async function recusarConfirmado() {
  const usuario = paraRecusar.value;
  paraRecusar.value = null;
  if (usuario) await store.decidir(usuario, "rejeitar");
}
</script>

<template>
  <div class="container-app py-8 sm:py-12">
    <PageHeader
      selo="Administração"
      titulo="Solicitações de cadastro"
      descricao="Aprove ou recuse as pessoas que se cadastraram. Só quem for aprovado consegue entrar na plataforma."
    >
      <div class="flex items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-sm">
        <div>
          <span class="block text-xs text-slate-500">Pendentes</span>
          <strong class="text-lg font-bold text-orange-600">{{ store.pendentes.length }}</strong>
        </div>
        <div class="h-8 w-px bg-slate-200"></div>
        <div>
          <span class="block text-xs text-slate-500">Mostrando</span>
          <strong class="text-lg font-bold text-slate-900">{{ store.filtrados.length }}</strong>
        </div>
      </div>
    </PageHeader>

    <AlertMessage v-if="store.erro" class="mt-6">{{ store.erro }}</AlertMessage>
    <AlertMessage v-if="store.mensagem" tipo="sucesso" class="mt-6">{{ store.mensagem }}</AlertMessage>

    <section class="card mt-8">
      <div class="card-barra"></div>
      <div class="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 class="text-lg font-semibold text-slate-800">Aguardando decisão</h2>
          <p class="mt-1 text-xs text-slate-500">Os mais antigos aparecem primeiro.</p>
        </div>
        <div class="flex gap-2 sm:max-w-sm sm:flex-1">
          <input v-model="store.busca" type="search" placeholder="Buscar por nome ou e-mail" aria-label="Buscar" class="input" />
          <button type="button" class="btn-secundario shrink-0 px-4" :disabled="store.carregando" title="Recarregar" @click="store.carregar()">↻</button>
        </div>
      </div>

      <LoadingSpinner v-if="store.carregando" texto="Carregando solicitações..." />

      <EmptyState
        v-else-if="!store.filtrados.length"
        :titulo="store.pendentes.length ? 'Nenhum resultado para a busca' : 'Nenhuma solicitação pendente'"
        :descricao="store.pendentes.length ? 'Limpe a busca para ver todas as solicitações.' : 'Novos cadastros vão aparecer aqui.'"
      />

      <ul v-else class="divide-y divide-slate-100 rounded-xl border border-slate-200">
        <li v-for="u in store.filtrados" :key="u.id" class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div class="min-w-0">
            <p class="truncate font-medium text-slate-800">{{ u.nome }}</p>
            <p class="truncate text-sm text-slate-600">{{ u.email }}</p>
            <p class="text-xs text-slate-400">Solicitado em {{ data(u.criadoEm, { comHora: true }) }}</p>
          </div>
          <div class="grid shrink-0 grid-cols-2 gap-2 sm:flex">
            <button
              type="button"
              :disabled="store.processandoId === u.id"
              class="btn-primario px-4 py-2 text-xs"
              @click="store.decidir(u, 'aprovar')"
            >
              Aprovar
            </button>
            <button
              type="button"
              :disabled="store.processandoId === u.id"
              class="btn-secundario px-4 py-2 text-xs hover:border-red-300 hover:text-red-600"
              @click="paraRecusar = u"
            >
              Recusar
            </button>
          </div>
        </li>
      </ul>
    </section>

    <!-- Confirmação de recusa -->
    <div
      v-if="paraRecusar"
      class="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-recusa"
      @click.self="paraRecusar = null"
      @keydown.esc="paraRecusar = null"
    >
      <div class="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        <div class="mb-4 h-1 w-10 rounded-full bg-red-400"></div>
        <h3 id="titulo-recusa" class="text-lg font-semibold text-slate-800">Recusar solicitação?</h3>
        <p class="mt-2 text-sm leading-6 text-slate-500">
          <strong class="font-semibold text-slate-700">{{ paraRecusar.nome }}</strong> não poderá entrar na plataforma.
        </p>
        <div class="mt-6 grid grid-cols-2 gap-3 sm:flex sm:justify-end">
          <button type="button" class="btn-secundario px-4 py-2.5" @click="paraRecusar = null">Cancelar</button>
          <button type="button" class="inline-flex items-center justify-center rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600" @click="recusarConfirmado">Recusar</button>
        </div>
      </div>
    </div>
  </div>
</template>

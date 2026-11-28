<template>
  <div class="flex min-h-screen flex-col bg-white text-slate-800">
    <!-- Navbar -->
    <header class="border-b border-slate-200 bg-white">
      <nav class="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
        <router-link to="/" class="flex items-center gap-3">
          <div class="flex items-end gap-1">
            <span class="h-3 w-1.5 rounded-sm bg-orange-300"></span>
            <span class="h-5 w-1.5 rounded-sm bg-orange-400"></span>
            <span class="h-7 w-1.5 rounded-sm bg-orange-500"></span>
          </div>
          <span class="text-xl font-semibold text-slate-800">
            Insights Estratégicos
          </span>
        </router-link>

        <div class="flex items-center gap-6 text-sm">
          <router-link
            to="/upload"
            class="text-slate-600 transition hover:text-orange-500"
          >
            Importar planilha
          </router-link>
          <router-link
            to="/dashboard"
            class="rounded-lg border border-slate-200 px-4 py-2 font-medium text-slate-700 transition hover:border-orange-300 hover:text-orange-600"
          >
            Dashboard
          </router-link>
        </div>
      </nav>
    </header>

    <!-- Conteúdo principal -->
    <main class="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
      <div class="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span
            class="inline-block rounded-full bg-orange-50 px-4 py-1.5 text-xs font-medium text-orange-600"
          >
            Administração
          </span>
          <h1 class="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
            Solicitações de cadastro
          </h1>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-500 md:text-base">
            Aprove ou recuse as pessoas que se cadastraram. Só quem for aprovado consegue entrar na plataforma.
          </p>
        </div>

        <div class="flex items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-sm">
          <div>
            <span class="block text-xs text-slate-500">Pendentes</span>
            <strong class="text-lg font-bold text-orange-600">{{ pendentes.length }}</strong>
          </div>
          <div class="h-8 w-px bg-slate-200"></div>
          <div>
            <span class="block text-xs text-slate-500">Mostrando</span>
            <strong class="text-lg font-bold text-slate-900">{{ listaFiltrada.length }}</strong>
          </div>
        </div>
      </div>

      <!-- Mensagens -->
      <p
        v-if="erro"
        class="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        {{ erro }}
      </p>
      <p
        v-if="mensagem"
        class="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
      >
        {{ mensagem }}
      </p>

      <!-- Lista -->
      <section class="mt-8 rounded-xl border border-slate-200 bg-white p-6 md:p-8">
        <div class="mb-4 h-1 w-10 rounded-full bg-orange-400"></div>

        <div class="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 class="text-lg font-semibold text-slate-800">Aguardando decisão</h2>
            <p class="mt-1 text-xs text-slate-500">
              Os mais antigos aparecem primeiro.
            </p>
          </div>

          <input
            v-model="busca"
            type="text"
            placeholder="Buscar por nome ou e-mail"
            class="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700 transition focus:border-orange-500 focus:outline-none sm:max-w-xs"
          />
        </div>

        <!-- Carregando -->
        <p v-if="carregando" class="py-10 text-center text-sm font-medium text-orange-600">
          Carregando solicitações...
        </p>

        <!-- Vazio -->
        <div
          v-else-if="!listaFiltrada.length"
          class="rounded-xl border border-slate-200 bg-slate-50 p-10 text-center"
        >
          <p class="font-semibold text-slate-700">
            {{ pendentes.length ? "Nenhum resultado para a busca" : "Nenhuma solicitação pendente" }}
          </p>
          <p class="mt-1 text-sm text-slate-500">
            {{
              pendentes.length
                ? "Limpe a busca para ver todas as solicitações."
                : "Novos cadastros vão aparecer aqui para você decidir."
            }}
          </p>
        </div>

        <!-- Tabela -->
        <div v-else class="overflow-x-auto rounded-xl border border-slate-200">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
              <tr>
                <th class="px-4 py-3.5 font-semibold">Nome</th>
                <th class="px-4 py-3.5 font-semibold">E-mail</th>
                <th class="px-4 py-3.5 font-semibold">Solicitado em</th>
                <th class="px-4 py-3.5 text-right font-semibold">Ações</th>
              </tr>
            </thead>

            <tbody class="divide-y divide-slate-100">
              <tr
                v-for="usuario in listaFiltrada"
                :key="usuario.id"
                class="transition hover:bg-orange-50/30"
              >
                <td class="px-4 py-3.5 font-medium text-slate-800">
                  {{ usuario.nome }}
                </td>
                <td class="px-4 py-3.5 text-slate-700">
                  {{ usuario.email }}
                </td>
                <td class="px-4 py-3.5 text-slate-600">
                  {{ formatarData(usuario.criadoEm) }}
                </td>
                <td class="px-4 py-3.5">
                  <div class="flex justify-end gap-2">
                    <button
                      type="button"
                      :disabled="processandoId === usuario.id"
                      class="rounded-lg bg-orange-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                      @click="decidir(usuario, 'aprovar')"
                    >
                      Aprovar
                    </button>
                    <button
                      type="button"
                      :disabled="processandoId === usuario.id"
                      class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-red-300 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                      @click="confirmarRecusa(usuario)"
                    >
                      Recusar
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>

    <!-- Confirmação de recusa -->
    <div
      v-if="usuarioParaRecusar"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-6"
      @click.self="usuarioParaRecusar = null"
    >
      <div class="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        <div class="mb-4 h-1 w-10 rounded-full bg-red-400"></div>
        <h3 class="text-lg font-semibold text-slate-800">Recusar solicitação?</h3>
        <p class="mt-2 text-sm leading-6 text-slate-500">
          <strong class="font-semibold text-slate-700">{{ usuarioParaRecusar.nome }}</strong>
          não poderá entrar na plataforma.
        </p>

        <div class="mt-6 flex justify-end gap-3">
          <button
            type="button"
            class="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-orange-400 hover:text-orange-600"
            @click="usuarioParaRecusar = null"
          >
            Cancelar
          </button>
          <button
            type="button"
            class="rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600"
            @click="recusarConfirmado"
          >
            Recusar
          </button>
        </div>
      </div>
    </div>

    <!-- Rodapé -->
    <footer class="border-t border-slate-200 bg-white px-6 py-6">
      <div
        class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-sm text-slate-400 md:flex-row"
      >
        <span>Projeto Integrador 2026/01</span>
        <span>Insights Estratégicos</span>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import api from "@/services/api";

const pendentes = ref([]);
const busca = ref("");
const carregando = ref(false);
const processandoId = ref(null);
const erro = ref("");
const mensagem = ref("");
const usuarioParaRecusar = ref(null);

// Ajuste as rotas abaixo para as do seu backend
const ROTA_LISTAR = "/api/admin/cadastros/pendentes";
const rotaDecisao = (id, acao) => `/api/admin/cadastros/${id}/${acao}`;

const listaFiltrada = computed(() => {
  const termo = busca.value.trim().toLowerCase();
  if (!termo) return pendentes.value;

  return pendentes.value.filter(
    (u) =>
      String(u.nome ?? "").toLowerCase().includes(termo) ||
      String(u.email ?? "").toLowerCase().includes(termo)
  );
});

function formatarData(valor) {
  if (!valor) return "-";
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return "-";
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function mensagemDeErro(e, padrao) {
  if (e.response?.status === 403) {
    return "Você não tem permissão de administrador para esta ação.";
  }
  return e.response?.data?.erro || padrao;
}

async function carregar() {
  erro.value = "";
  carregando.value = true;

  try {
    const { data } = await api.get(ROTA_LISTAR);
    pendentes.value = [...data].sort(
      (a, b) => new Date(a.criadoEm) - new Date(b.criadoEm)
    );
  } catch (e) {
    erro.value = mensagemDeErro(e, "Não foi possível carregar as solicitações.");
  } finally {
    carregando.value = false;
  }
}

async function decidir(usuario, acao) {
  erro.value = "";
  mensagem.value = "";
  processandoId.value = usuario.id;

  try {
    await api.put(rotaDecisao(usuario.id, acao));

    pendentes.value = pendentes.value.filter((u) => u.id !== usuario.id);
    mensagem.value =
      acao === "aprovar"
        ? `${usuario.nome} foi aprovado(a) e já pode entrar.`
        : `A solicitação de ${usuario.nome} foi recusada.`;
  } catch (e) {
    erro.value = mensagemDeErro(
      e,
      acao === "aprovar"
        ? "Não foi possível aprovar. Tente novamente."
        : "Não foi possível recusar. Tente novamente."
    );
  } finally {
    processandoId.value = null;
  }
}

function confirmarRecusa(usuario) {
  usuarioParaRecusar.value = usuario;
}

async function recusarConfirmado() {
  const usuario = usuarioParaRecusar.value;
  usuarioParaRecusar.value = null;
  if (usuario) await decidir(usuario, "recusar");
}

onMounted(carregar);
</script>
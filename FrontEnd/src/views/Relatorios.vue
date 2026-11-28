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
            to="/"
            class="text-slate-600 transition hover:text-orange-500"
          >
            Início
          </router-link>
          <router-link
            to="/upload"
            class="text-slate-600 transition hover:text-orange-500"
          >
            Importar planilha
          </router-link>
          <router-link
            v-if="ehAdmin"
            to="/admin/cadastros"
            class="rounded-lg border border-orange-300 px-4 py-2 font-semibold text-orange-600 transition hover:bg-orange-50"
          >
            Aprovar cadastros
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
      <!-- Cabeçalho da página -->
      <div class="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span
            class="inline-block rounded-full bg-orange-50 px-4 py-1.5 text-xs font-medium text-orange-600"
          >
            Exportação &amp; Consulta
          </span>
          <h1 class="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
            Relatórios Gerenciais
          </h1>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-500 md:text-base">
            Consulte, filtre e exporte os registros consolidados da carteira comercial.
          </p>
        </div>

        <button
          type="button"
          @click="exportarCSV"
          :disabled="!store.registrosFiltrados.length"
          class="w-fit rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
        >
          Exportar CSV
        </button>
      </div>

      <!-- Filtros -->
      <section class="mt-8 rounded-xl border border-slate-200 bg-white p-6 md:p-8">
        <div class="mb-4 h-1 w-10 rounded-full bg-orange-400"></div>

        <div class="mb-5 flex items-center justify-between">
          <h2 class="text-lg font-semibold text-slate-800">Filtros</h2>
          <button
            type="button"
            @click="limparFiltros"
            class="text-sm font-medium text-orange-500 transition hover:text-orange-600"
          >
            Limpar filtros
          </button>
        </div>

        <div class="grid gap-4 md:grid-cols-3">
          <div>
            <label class="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-500">
              Nível do cliente
            </label>
            <select
              v-model="store.filtros.nivel"
              class="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700 transition focus:border-orange-500 focus:outline-none"
            >
              <option value="">Todos os Níveis</option>
              <option value="A">Classe A</option>
              <option value="B">Classe B</option>
              <option value="C">Classe C</option>
            </select>
          </div>

          <div>
            <label class="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-500">
              Segmento
            </label>
            <input
              v-model="store.filtros.segmento"
              type="text"
              placeholder="Filtrar segmento..."
              class="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700 transition focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label class="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-500">
              Consultor
            </label>
            <input
              v-model="store.filtros.consultor"
              type="text"
              placeholder="Filtrar consultor..."
              class="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700 transition focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      <!-- Tabela de dados -->
      <section class="mt-8 rounded-xl border border-slate-200 bg-white p-6 md:p-8">
        <div class="mb-4 h-1 w-10 rounded-full bg-orange-400"></div>

        <div class="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 class="text-lg font-semibold text-slate-800">Registros do relatório</h2>
            <p class="mt-1 text-xs text-slate-500">
              Exibindo {{ store.registrosFiltrados.length }} registro(s) de acordo com os filtros aplicados
            </p>
          </div>
          <span class="w-fit rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-600">
            {{ store.registrosFiltrados.length }} linha(s)
          </span>
        </div>

        <div
          v-if="!store.registrosFiltrados.length"
          class="rounded-xl border border-slate-200 bg-slate-50 p-10 text-center"
        >
          <p class="font-semibold text-slate-700">Nenhum registro encontrado</p>
          <p class="mt-1 text-sm text-slate-500">
            Ajuste os filtros ou importe uma planilha para visualizar os dados.
          </p>
        </div>

        <div v-else class="overflow-x-auto rounded-xl border border-slate-200">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
              <tr>
                <th class="px-4 py-3.5 font-semibold">Cód. Cliente</th>
                <th class="px-4 py-3.5 font-semibold">Consultor</th>
                <th class="px-4 py-3.5 font-semibold">Segmento</th>
                <th class="px-4 py-3.5 font-semibold">Nível</th>
                <th class="px-4 py-3.5 font-semibold">Faturamento</th>
                <th class="px-4 py-3.5 font-semibold">Serviço</th>
              </tr>
            </thead>

            <tbody class="divide-y divide-slate-100">
              <tr
                v-for="(item, idx) in store.registrosFiltrados"
                :key="item.id ?? item.codigo_cliente ?? idx"
                class="transition hover:bg-orange-50/30"
              >
                <td class="px-4 py-3.5 font-medium text-slate-700">
                  {{ item.codigo_cliente ?? "-" }}
                </td>
                <td class="px-4 py-3.5 text-slate-700">
                  {{ item.consultor ?? "-" }}
                </td>
                <td class="px-4 py-3.5 text-slate-700">
                  {{ item.segmento ?? "-" }}
                </td>
                <td class="px-4 py-3.5">
                  <span class="inline-block rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-600">
                    {{ item.nivel_cliente ?? "-" }}
                  </span>
                </td>
                <td class="px-4 py-3.5 font-medium text-slate-800">
                  {{ item.faixa_faturamento ?? item.faturamento_anual ?? "-" }}
                </td>
                <td class="px-4 py-3.5 text-slate-700">
                  {{ item.servico ?? item.servico_contratado ?? "-" }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="mt-6 flex justify-end">
          <router-link
            to="/dashboard"
            class="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-orange-400 hover:text-orange-600"
          >
            Voltar ao Dashboard
          </router-link>
        </div>
      </section>
    </main>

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
import { onMounted } from "vue";
import { useDadosStore } from "@/stores/DadosStore";
import { useUsuario } from "@/services/useUsuario";

const store = useDadosStore();
const { ehAdmin } = useUsuario();

onMounted(() => {
  if (typeof store.carregarDashboard === "function" && !store.registros?.length) {
    store.carregarDashboard();
  }
});

function limparFiltros() {
  store.filtros.nivel = "";
  store.filtros.segmento = "";
  store.filtros.consultor = "";
}

function escaparCSV(valor) {
  const texto = String(valor ?? "");
  if (texto.includes(";") || texto.includes('"') || texto.includes("\n")) {
    return `"${texto.replace(/"/g, '""')}"`;
  }
  return texto;
}

function exportarCSV() {
  if (!store.registrosFiltrados.length) return;

  const cabecalho = [
    "Codigo",
    "Consultor",
    "Segmento",
    "Nivel",
    "Faturamento",
    "Servico",
  ];

  const linhas = [
    cabecalho,
    ...store.registrosFiltrados.map((r) => [
      r.codigo_cliente ?? "",
      r.consultor ?? "",
      r.segmento ?? "",
      r.nivel_cliente ?? "",
      r.faixa_faturamento ?? r.faturamento_anual ?? "",
      r.servico ?? r.servico_contratado ?? "",
    ]),
  ];

  const conteudoCSV =
    "\uFEFF" + linhas.map((linha) => linha.map(escaparCSV).join(";")).join("\n");

  const blob = new Blob([conteudoCSV], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "relatorio.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
</script>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useDashboardStore } from "@/stores/dashboard";
import { data, moeda } from "@/utils/formatacao";
import PageHeader from "@/components/PageHeader.vue";
import AlertMessage from "@/components/AlertMessage.vue";
import EmptyState from "@/components/EmptyState.vue";
import LoadingSpinner from "@/components/LoadingSpinner.vue";
import FiltrosCarteira from "@/components/FiltrosCarteira.vue";

const store = useDashboardStore();
const POR_PAGINA = 25;
const pagina = ref(1);

onMounted(() => {
  store.carregar();
  store.carregarLotes();
});

const totalPaginas = computed(() => Math.max(1, Math.ceil(store.registrosFiltrados.length / POR_PAGINA)));
const paginaAtual = computed(() =>
  store.registrosFiltrados.slice((pagina.value - 1) * POR_PAGINA, pagina.value * POR_PAGINA)
);
watch(() => store.registrosFiltrados.length, () => (pagina.value = 1));

const corStatus = {
  PROCESSADO: "bg-emerald-100 text-emerald-700",
  PROCESSANDO: "bg-amber-100 text-amber-800",
  ERRO: "bg-red-100 text-red-700",
};

const COLUNAS_CSV = [
  ["Codigo", "codigo_cliente"],
  ["Cliente", "nome_cliente"],
  ["Consultor", "consultor"],
  ["Segmento", "segmento"],
  ["Nivel", "nivel_cliente"],
  ["Faturamento anual", "faturamento_anual"],
  ["Servicos", "servicos_contratados"],
  ["Data contratacao", "data_contratacao"],
  ["Cidade", "cidade"],
  ["UF", "uf"],
];

function celulaCSV(valor) {
  let texto = String(valor ?? "");
  if (/^[=+\-@]/.test(texto)) texto = `'${texto}`; // evita fórmulas maliciosas no Excel
  return /[;"\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

function exportarCSV() {
  const linhas = [
    COLUNAS_CSV.map(([titulo]) => titulo),
    ...store.registrosFiltrados.map((r) =>
      COLUNAS_CSV.map(([, campo]) =>
        campo === "faturamento_anual" ? String(r[campo] ?? "").replace(".", ",") : r[campo]
      )
    ),
  ];
  const csv = "﻿" + linhas.map((l) => l.map(celulaCSV).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const link = Object.assign(document.createElement("a"), {
    href: url,
    download: `relatorio-carteira-${new Date().toISOString().slice(0, 10)}.csv`,
  });
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="container-app py-8 sm:py-12">
    <PageHeader selo="Exportação & Consulta" titulo="Relatórios gerenciais" descricao="Consulte, filtre e exporte os registros consolidados da carteira comercial.">
      <button type="button" class="btn-primario" :disabled="!store.registrosFiltrados.length" @click="exportarCSV">Exportar CSV</button>
    </PageHeader>

    <AlertMessage v-if="store.erro" class="mt-6">{{ store.erro }}</AlertMessage>
    <LoadingSpinner v-if="store.carregando && !store.carregado" />

    <template v-else>
      <FiltrosCarteira v-if="store.registros.length" class="mt-8" com-busca />

      <section class="card mt-8">
        <div class="card-barra"></div>
        <div class="mb-5">
          <h2 class="text-lg font-semibold text-slate-800">Registros do relatório</h2>
          <p class="mt-1 text-xs text-slate-500">{{ store.registrosFiltrados.length }} de {{ store.registros.length }} registro(s)</p>
        </div>

        <EmptyState
          v-if="!store.registrosFiltrados.length"
          :titulo="store.registros.length ? 'Nenhum registro com esses filtros' : 'Nenhum registro importado'"
          :descricao="store.registros.length ? 'Ajuste ou limpe os filtros.' : 'Importe uma planilha para visualizar os dados.'"
        >
          <RouterLink v-if="!store.registros.length" to="/upload" class="btn-primario">Importar planilha</RouterLink>
        </EmptyState>

        <template v-else>
          <!-- Mobile: cartões -->
          <ul class="space-y-3 md:hidden">
            <li v-for="r in paginaAtual" :key="r.codigo_cliente" class="rounded-xl border border-slate-200 p-4 text-sm">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <p class="truncate font-semibold text-slate-800">{{ r.nome_cliente }}</p>
                  <p class="text-xs text-slate-500">{{ r.codigo_cliente }} · {{ r.cidade }}/{{ r.uf }}</p>
                </div>
                <span class="shrink-0 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-600">{{ r.nivel_cliente }}</span>
              </div>
              <dl class="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div><dt class="text-slate-400">Consultor</dt><dd class="text-slate-700">{{ r.consultor }}</dd></div>
                <div><dt class="text-slate-400">Segmento</dt><dd class="text-slate-700">{{ r.segmento }}</dd></div>
                <div><dt class="text-slate-400">Faturamento</dt><dd class="font-semibold text-slate-800">{{ moeda(r.faturamento_anual) }}</dd></div>
                <div><dt class="text-slate-400">Contratação</dt><dd class="text-slate-700">{{ data(r.data_contratacao) }}</dd></div>
                <div class="col-span-2"><dt class="text-slate-400">Serviços</dt><dd class="text-slate-700">{{ r.servicos_contratados || "-" }}</dd></div>
              </dl>
            </li>
          </ul>

          <!-- Desktop: tabela -->
          <div class="hidden overflow-x-auto rounded-xl border border-slate-200 md:block">
            <table class="tabela">
              <thead>
                <tr>
                  <th>Código</th><th>Cliente</th><th>Consultor</th><th>Segmento</th><th>Nível</th>
                  <th class="text-right">Faturamento</th><th>Serviços</th><th>Contratação</th><th>Cidade/UF</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="r in paginaAtual" :key="r.codigo_cliente" class="transition hover:bg-orange-50/30">
                  <td class="font-medium text-slate-700">{{ r.codigo_cliente }}</td>
                  <td class="max-w-[14rem] truncate text-slate-800" :title="r.nome_cliente">{{ r.nome_cliente }}</td>
                  <td class="whitespace-nowrap text-slate-700">{{ r.consultor }}</td>
                  <td class="whitespace-nowrap text-slate-700">{{ r.segmento }}</td>
                  <td><span class="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-600">{{ r.nivel_cliente }}</span></td>
                  <td class="whitespace-nowrap text-right font-medium text-slate-800">{{ moeda(r.faturamento_anual) }}</td>
                  <td class="max-w-[12rem] truncate text-slate-700" :title="r.servicos_contratados">{{ r.servicos_contratados || "-" }}</td>
                  <td class="whitespace-nowrap text-slate-700">{{ data(r.data_contratacao) }}</td>
                  <td class="whitespace-nowrap text-slate-700">{{ r.cidade }}/{{ r.uf }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <nav v-if="totalPaginas > 1" class="mt-5 flex items-center justify-between gap-3 text-sm" aria-label="Paginação">
            <button type="button" class="btn-secundario px-4 py-2" :disabled="pagina === 1" @click="pagina--">Anterior</button>
            <span class="text-slate-500">Página {{ pagina }} de {{ totalPaginas }}</span>
            <button type="button" class="btn-secundario px-4 py-2" :disabled="pagina === totalPaginas" @click="pagina++">Próxima</button>
          </nav>
        </template>
      </section>

      <section v-if="store.lotes.length" class="card mt-8">
        <div class="card-barra"></div>
        <h2 class="text-lg font-semibold text-slate-800">Histórico de importações</h2>
        <p class="mt-1 text-xs text-slate-500">Últimas 20 planilhas enviadas</p>
        <ul class="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-200">
          <li v-for="l in store.lotes" :key="l.id" class="flex flex-col gap-2 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
            <div class="min-w-0">
              <p class="truncate font-medium text-slate-800">#{{ l.id }} · {{ l.arquivoNome }}</p>
              <p class="text-xs text-slate-500">{{ data(l.enviadoEm, { comHora: true }) }} · {{ l.mensagem }}</p>
            </div>
            <span class="w-fit shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold" :class="corStatus[l.status] ?? 'bg-slate-100 text-slate-600'">{{ l.status }}</span>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>

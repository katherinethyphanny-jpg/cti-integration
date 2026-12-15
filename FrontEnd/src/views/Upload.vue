<script setup>
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { COLUNAS, TIPOS, useUploadStore } from "@/stores/upload";
import { useDashboardStore } from "@/stores/dashboard";
import PageHeader from "@/components/PageHeader.vue";
import StatCard from "@/components/StatCard.vue";
import AlertMessage from "@/components/AlertMessage.vue";
import LoadingSpinner from "@/components/LoadingSpinner.vue";

const store = useUploadStore();
const dashboard = useDashboardStore();
const router = useRouter();

const inputArquivo = ref(null);
const arrastando = ref(false);
const filtroTipo = ref("todos");
const somenteErros = ref(false);
const POR_PAGINA = 50;
const quantidade = ref(POR_PAGINA);

const filtros = computed(() => [
  { valor: "todos", rotulo: "Todos", qtd: store.problemas.length },
  ...Object.entries(TIPOS).map(([valor, rotulo]) => ({ valor, rotulo, qtd: store.contagemPorTipo[valor] ?? 0 })),
].filter((f) => f.valor === "todos" || f.qtd > 0));

const problemasFiltrados = computed(() =>
  store.problemas.filter(
    (p) => (filtroTipo.value === "todos" || p.tipo === filtroTipo.value) && (!somenteErros.value || p.nivel === "erro")
  )
);
const problemasVisiveis = computed(() => problemasFiltrados.value.slice(0, quantidade.value));

watch([filtroTipo, somenteErros], () => (quantidade.value = POR_PAGINA));

const estiloTipo = {
  vazio: "bg-amber-100 text-amber-800",
  data: "bg-red-100 text-red-700",
  duplicidade: "bg-purple-100 text-purple-700",
  digitacao: "bg-orange-100 text-orange-700",
  estrutura: "bg-slate-200 text-slate-700",
};

function escolherArquivo(arquivo) {
  filtroTipo.value = "todos";
  quantidade.value = POR_PAGINA;
  if (arquivo) store.lerArquivo(arquivo);
}

function aoSelecionar(evento) {
  escolherArquivo(evento.target.files?.[0]);
  evento.target.value = ""; // permite escolher o mesmo arquivo de novo
}

function aoSoltar(evento) {
  arrastando.value = false;
  escolherArquivo(evento.dataTransfer?.files?.[0]);
}

async function confirmar() {
  const ok = await store.confirmar();
  if (ok) dashboard.invalidar();
}

function irAoDashboard() {
  router.push("/dashboard");
}
</script>

<template>
  <div class="container-app py-8 sm:py-12">
    <PageHeader
      selo="ETL & Qualidade de Dados"
      titulo="Importação e validação de dados"
      descricao="Envie sua planilha para identificar campos vazios, datas inválidas, duplicidades e erros de digitação."
    />

    <!-- Seleção de arquivo -->
    <section class="card mt-8">
      <div class="card-barra"></div>
      <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 class="text-lg font-semibold text-slate-800">Selecionar planilha</h2>
          <p class="mt-1 text-sm text-slate-500">Formatos aceitos: <strong class="font-medium text-slate-700">XLSX, XLS e CSV</strong> (até 10 MB).</p>
        </div>
        <details class="text-xs text-slate-500 sm:text-right">
          <summary class="cursor-pointer font-medium text-orange-600">Colunas esperadas</summary>
          <p class="mt-2 max-w-sm leading-5">{{ COLUNAS.join(", ") }}. Apenas <em>servicos_contratados</em> é opcional (separe vários com ";").</p>
        </details>
      </div>

      <label
        for="arquivo"
        class="mt-6 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition sm:p-8"
        :class="arrastando ? 'border-orange-400 bg-orange-50' : 'border-slate-300 bg-slate-50/60 hover:border-orange-400 hover:bg-orange-50/30'"
        @dragover.prevent="arrastando = true"
        @dragleave.prevent="arrastando = false"
        @drop.prevent="aoSoltar"
      >
        <svg class="h-10 w-10 text-orange-400" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
        </svg>
        <span class="text-sm text-slate-600">
          <span class="font-semibold text-orange-600">Clique para escolher</span>
          <span class="hidden sm:inline"> ou arraste o arquivo aqui</span>
        </span>
        <span v-if="store.arquivoNome" class="max-w-full truncate rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm">
          {{ store.arquivoNome }}
        </span>
        <input id="arquivo" ref="inputArquivo" type="file" accept=".xlsx,.xls,.csv" class="sr-only" @change="aoSelecionar" />
      </label>

      <LoadingSpinner v-if="store.carregando" texto="Analisando planilha..." />
      <AlertMessage v-if="store.erro" class="mt-4">{{ store.erro }}</AlertMessage>
    </section>

    <template v-if="store.temDados && !store.carregando">
      <!-- Resumo -->
      <section class="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        <StatCard rotulo="Registros" :valor="store.linhas.length" :dica="store.linhasEmBranco ? `${store.linhasEmBranco} linha(s) em branco ignorada(s)` : ''" />
        <StatCard rotulo="Erros" :valor="store.totalErros" cor="text-red-600" barra="bg-red-400" :dica="store.totalAvisos ? `+ ${store.totalAvisos} aviso(s)` : ''" />
        <StatCard rotulo="Linhas com erro" :valor="store.linhasComErro.size" cor="text-orange-500" barra="bg-orange-500" />
        <StatCard rotulo="Linhas válidas" :valor="store.validas.length" cor="text-emerald-600" barra="bg-emerald-500" />
      </section>

      <!-- Relatório de validação -->
      <section class="card mt-8">
        <div class="card-barra"></div>
        <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 class="text-lg font-semibold text-slate-800">Relatório de validação</h2>
            <p class="mt-1 text-xs text-slate-500">Erros impedem a importação da linha; avisos são só alertas.</p>
          </div>
          <div class="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            <button
              v-for="f in filtros"
              :key="f.valor"
              type="button"
              class="shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition"
              :class="filtroTipo === f.valor ? 'bg-orange-500 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-orange-300 hover:text-orange-600'"
              @click="filtroTipo = f.valor"
            >
              {{ f.rotulo }} <span class="opacity-70">({{ f.qtd }})</span>
            </button>
          </div>
        </div>

        <label v-if="store.totalAvisos" class="mt-4 inline-flex items-center gap-2 text-sm text-slate-600">
          <input v-model="somenteErros" type="checkbox" class="h-4 w-4 accent-orange-500" />
          Mostrar só erros
        </label>

        <AlertMessage v-if="!problemasFiltrados.length" tipo="sucesso" class="mt-5">Nenhum problema encontrado!</AlertMessage>

        <template v-else>
          <!-- Mobile: cartões -->
          <ul class="mt-5 space-y-3 md:hidden">
            <li v-for="(p, i) in problemasVisiveis" :key="i" class="rounded-xl border border-slate-200 p-4 text-sm">
              <div class="flex items-center justify-between gap-2">
                <span class="font-semibold text-slate-800">Linha {{ p.linha }} · {{ p.coluna }}</span>
                <span class="rounded-full px-2.5 py-0.5 text-xs font-medium" :class="p.nivel === 'aviso' ? 'bg-slate-100 text-slate-600' : estiloTipo[p.tipo]">
                  {{ p.nivel === "aviso" ? "Aviso" : TIPOS[p.tipo] }}
                </span>
              </div>
              <p class="mt-2 text-slate-600">{{ p.mensagem }}</p>
              <p v-if="p.valor !== ''" class="mt-1 break-all text-xs text-red-600">Valor: {{ p.valor }}</p>
              <p class="mt-1 text-xs font-medium text-orange-600">{{ p.sugestao }}</p>
            </li>
          </ul>

          <!-- Desktop: tabela -->
          <div class="mt-5 hidden overflow-x-auto rounded-xl border border-slate-200 md:block">
            <table class="tabela">
              <thead>
                <tr><th>Linha</th><th>Tipo</th><th>Coluna</th><th>Valor encontrado</th><th>Problema</th><th>O que corrigir</th></tr>
              </thead>
              <tbody>
                <tr v-for="(p, i) in problemasVisiveis" :key="i" class="transition hover:bg-orange-50/30">
                  <td class="font-medium text-slate-700">{{ p.linha }}</td>
                  <td>
                    <span class="inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium" :class="p.nivel === 'aviso' ? 'bg-slate-100 text-slate-600' : estiloTipo[p.tipo]">
                      {{ p.nivel === "aviso" ? "Aviso" : TIPOS[p.tipo] }}
                    </span>
                  </td>
                  <td class="font-medium text-slate-800">{{ p.coluna }}</td>
                  <td class="max-w-[12rem] truncate font-medium text-red-600" :title="String(p.valor)">{{ p.valor !== "" ? p.valor : "Vazio" }}</td>
                  <td class="text-slate-600">{{ p.mensagem }}</td>
                  <td class="font-medium text-orange-600">{{ p.sugestao }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-if="problemasFiltrados.length > quantidade" class="mt-4 text-center">
            <button type="button" class="btn-secundario" @click="quantidade += POR_PAGINA">
              Mostrar mais ({{ problemasFiltrados.length - quantidade }} restantes)
            </button>
          </div>
        </template>
      </section>

      <!-- Pré-visualização -->
      <section class="card mt-8">
        <div class="card-barra"></div>
        <h2 class="text-lg font-semibold text-slate-800">Pré-visualização</h2>
        <p class="mt-1 text-xs text-slate-500">5 primeiras linhas lidas (role para o lado no celular)</p>
        <div class="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table class="tabela">
            <thead>
              <tr><th>Linha</th><th v-for="c in COLUNAS" :key="c">{{ c }}</th></tr>
            </thead>
            <tbody>
              <tr v-for="linha in store.linhas.slice(0, 5)" :key="linha._linha" :class="store.linhasComErro.has(linha._linha) ? 'bg-red-50/40' : ''">
                <td class="font-medium text-slate-500">{{ linha._linha }}</td>
                <td v-for="c in COLUNAS" :key="c" class="whitespace-nowrap text-slate-700">{{ linha[c] || "-" }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Confirmação -->
      <section class="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6 md:p-8">
        <div class="card-barra"></div>
        <h2 class="text-lg font-semibold text-slate-800">Confirmar importação</h2>

        <template v-if="!store.resultado">
          <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Somente as <strong class="font-semibold text-slate-800">{{ store.validas.length }}</strong> linha(s) sem erros serão enviadas.
            As linhas com erro ficam de fora até serem corrigidas na planilha.
          </p>
          <AlertMessage v-if="store.erroEnvio" class="mt-4">{{ store.erroEnvio }}</AlertMessage>
          <div class="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="button" :disabled="store.enviando || !store.validas.length" class="btn-primario" @click="confirmar">
              <span v-if="store.enviando" class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
              {{ store.enviando ? "Processando (pode levar até 1 min)..." : `Importar ${store.validas.length} linha(s)` }}
            </button>
            <RouterLink to="/dashboard" class="btn-secundario">Ir para o dashboard</RouterLink>
          </div>
        </template>

        <template v-else>
          <AlertMessage tipo="sucesso" class="mt-4">
            Importação concluída: <strong>{{ store.resultado.gravadas ?? store.resultado.enviadasAoEtl }}</strong> cliente(s) gravado(s)
            <span v-if="store.resultado.loteId"> no lote #{{ store.resultado.loteId }}</span>.
            <span v-if="store.resultado.recusadasNoEtl"> {{ store.resultado.recusadasNoEtl }} linha(s) recusada(s) na limpeza.</span>
          </AlertMessage>
          <AlertMessage v-if="store.resultado.recusas.length" tipo="aviso" class="mt-3">
            O servidor recusou {{ store.resultado.validacao.linhasComProblema }} linha(s):
            <ul class="mt-2 list-inside list-disc">
              <li v-for="(p, i) in store.resultado.recusas.slice(0, 10)" :key="i">Linha {{ p.linha }} ({{ p.coluna }}): {{ p.mensagem }}</li>
            </ul>
          </AlertMessage>
          <div class="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="button" class="btn-primario" @click="irAoDashboard">Ver dashboard</button>
            <button type="button" class="btn-secundario" @click="store.limpar()">Importar outra planilha</button>
          </div>
        </template>
      </section>
    </template>
  </div>
</template>

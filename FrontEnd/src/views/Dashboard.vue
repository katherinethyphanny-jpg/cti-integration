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
            to="/relatorios"
            class="rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-orange-600"
          >
            Relatórios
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
            Dashboard Comercial
          </span>
          <h1 class="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
            Análise e desempenho da carteira
          </h1>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-500 md:text-base">
            Acompanhe os indicadores e os gráficos gerados a partir das planilhas importadas e validadas.
          </p>
        </div>

        <div class="flex items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-sm">
          <div>
            <span class="block text-xs text-slate-500">Registros filtrados</span>
            <strong class="text-lg font-bold text-slate-900">{{ registros.length }}</strong>
          </div>
          <div class="h-8 w-px bg-slate-200"></div>
          <div>
            <span class="block text-xs text-slate-500">Segmento líder</span>
            <strong class="text-base font-semibold text-orange-600">{{ segmentoPrincipal }}</strong>
          </div>
        </div>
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
              <option value="">Todos</option>
              <option v-for="nivel in niveis" :key="nivel" :value="nivel">
                {{ nivel }}
              </option>
            </select>
          </div>

          <div>
            <label class="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-500">
              Segmento
            </label>
            <select
              v-model="store.filtros.segmento"
              class="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700 transition focus:border-orange-500 focus:outline-none"
            >
              <option value="">Todos</option>
              <option v-for="segmento in segmentos" :key="segmento" :value="segmento">
                {{ segmento }}
              </option>
            </select>
          </div>

          <div>
            <label class="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-500">
              Consultor
            </label>
            <input
              v-model="store.filtros.consultor"
              type="text"
              placeholder="Pesquisar consultor"
              class="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700 transition focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      <!-- Indicadores (KPIs) -->
      <section class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
          <div class="mb-5 h-1 w-10 rounded-full bg-orange-400"></div>
          <p class="text-sm text-slate-500">Total de clientes</p>
          <p class="mt-2 text-3xl font-bold text-slate-900">{{ totalClientes }}</p>
        </div>

        <div class="rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
          <div class="mb-5 h-1 w-10 rounded-full bg-orange-500"></div>
          <p class="text-sm text-slate-500">Faturamento total</p>
          <p class="mt-2 text-2xl font-bold text-emerald-600">{{ moeda(faturamentoTotal) }}</p>
        </div>

        <div class="rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
          <div class="mb-5 h-1 w-10 rounded-full bg-orange-300"></div>
          <p class="text-sm text-slate-500">Faturamento médio</p>
          <p class="mt-2 text-2xl font-bold text-slate-800">{{ moeda(faturamentoMedio) }}</p>
        </div>

        <div class="rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
          <div class="mb-5 h-1 w-10 rounded-full bg-orange-500"></div>
          <p class="text-sm text-slate-500">Serviço mais contratado</p>
          <p class="mt-2 truncate text-xl font-bold text-orange-500" :title="servicoPrincipal">
            {{ servicoPrincipal }}
          </p>
        </div>
      </section>

      <!-- Estado vazio -->
      <section
        v-if="!registros.length"
        class="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-10 text-center"
      >
        <div class="mx-auto mb-4 h-1 w-10 rounded-full bg-orange-400"></div>
        <h2 class="text-lg font-semibold text-slate-800">Nenhum registro encontrado</h2>
        <p class="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          Importe uma planilha corrigida ou limpe os filtros para visualizar os 4 gráficos.
        </p>
        <router-link
          to="/upload"
          class="mt-6 inline-block rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
        >
          Importar planilha
        </router-link>
      </section>

      <!-- 4 Gráficos -->
      <section v-else class="mt-8 grid gap-6 lg:grid-cols-2">
        <!-- Gráfico 1: Barras Horizontais -->
        <div class="rounded-xl border border-slate-200 bg-white p-6 transition hover:shadow-md md:p-8">
          <div class="mb-4 h-1 w-10 rounded-full bg-orange-400"></div>
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="text-lg font-semibold text-slate-800">Clientes por segmento</h3>
              <p class="mt-1 text-xs text-slate-500">Quantidade de registros por segmento</p>
            </div>
            <span class="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-600">
              Barras
            </span>
          </div>

          <div v-if="dadosSegmentos.length" class="mt-6 space-y-4">
            <div v-for="item in dadosSegmentos" :key="item.nome">
              <div class="mb-1.5 flex justify-between text-sm">
                <span class="text-slate-700">{{ item.nome }}</span>
                <strong class="text-slate-900">{{ item.total }}</strong>
              </div>
              <div class="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  class="h-full rounded-full bg-orange-500 transition-all duration-500"
                  :style="{ width: percentual(item.total, maiorSegmento) + '%' }"
                ></div>
              </div>
            </div>
          </div>
          <p v-else class="mt-6 text-sm text-slate-400">
            Não há dados de segmentos disponíveis.
          </p>
        </div>

        <!-- Gráfico 2: Rosca / Donut -->
        <div class="rounded-xl border border-slate-200 bg-white p-6 transition hover:shadow-md md:p-8">
          <div class="mb-4 h-1 w-10 rounded-full bg-orange-400"></div>
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="text-lg font-semibold text-slate-800">Clientes por nível</h3>
              <p class="mt-1 text-xs text-slate-500">Distribuição proporcional da carteira</p>
            </div>
            <span class="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-600">
              Rosca
            </span>
          </div>

          <div v-if="fatiasRosca.length" class="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
            <div class="relative h-40 w-40 shrink-0">
              <svg viewBox="0 0 36 36" class="h-full w-full -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="transparent"
                  stroke="#f1f5f9"
                  stroke-width="3.8"
                />
                <circle
                  v-for="(fatia, idx) in fatiasRosca"
                  :key="fatia.nome"
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="transparent"
                  :stroke="coresLaranja[idx % coresLaranja.length]"
                  stroke-width="3.8"
                  :stroke-dasharray="`${fatia.porcentagem} ${100 - fatia.porcentagem}`"
                  :stroke-dashoffset="-fatia.offset"
                />
              </svg>
              <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span class="text-xl font-bold text-slate-900">{{ registros.length }}</span>
                <span class="text-[11px] text-slate-400">registros</span>
              </div>
            </div>

            <div class="w-full space-y-2 sm:max-w-[200px]">
              <div
                v-for="(fatia, idx) in fatiasRosca"
                :key="fatia.nome"
                class="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
              >
                <div class="flex items-center gap-2 truncate">
                  <span
                    class="h-2.5 w-2.5 shrink-0 rounded-full"
                    :style="{ backgroundColor: coresLaranja[idx % coresLaranja.length] }"
                  ></span>
                  <span class="truncate text-slate-700">{{ fatia.nome }}</span>
                </div>
                <strong class="ml-2 text-slate-900">
                  {{ Math.round(fatia.porcentagem) }}%
                </strong>
              </div>
            </div>
          </div>
          <p v-else class="mt-6 text-sm text-slate-400">
            Não há dados de níveis disponíveis.
          </p>
        </div>

        <!-- Gráfico 3: Colunas Verticais -->
        <div class="rounded-xl border border-slate-200 bg-white p-6 transition hover:shadow-md md:p-8">
          <div class="mb-4 h-1 w-10 rounded-full bg-orange-400"></div>
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="text-lg font-semibold text-slate-800">Faturamento por segmento</h3>
              <p class="mt-1 text-xs text-slate-500">Soma do faturamento anual por segmento</p>
            </div>
            <span class="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-600">
              Colunas
            </span>
          </div>

          <div v-if="faturamentoPorSegmento.length" class="mt-6">
            <div class="flex h-48 items-end justify-around gap-3 border-b border-slate-200 pt-6">
              <div
                v-for="(item, idx) in faturamentoPorSegmento.slice(0, 6)"
                :key="item.nome"
                class="flex h-full flex-1 flex-col items-center justify-end"
              >
                <span class="mb-2 text-[11px] font-semibold text-slate-600">
                  {{ moedaCompacta(item.total) }}
                </span>
                <div
                  class="w-full max-w-[40px] rounded-t-md transition-all duration-500"
                  :style="{
                    height: Math.max(8, percentual(item.total, maiorFaturamento)) + '%',
                    backgroundColor: coresLaranja[idx % coresLaranja.length]
                  }"
                  :title="`${item.nome}: ${moeda(item.total)}`"
                ></div>
              </div>
            </div>

            <div class="mt-3 flex justify-around gap-3">
              <div
                v-for="item in faturamentoPorSegmento.slice(0, 6)"
                :key="item.nome"
                class="flex-1 truncate text-center text-xs text-slate-500"
                :title="item.nome"
              >
                {{ item.nome }}
              </div>
            </div>
          </div>
          <p v-else class="mt-6 text-sm text-slate-400">
            Não há informações de faturamento disponíveis.
          </p>
        </div>

        <!-- Gráfico 4: Ranking -->
        <div class="rounded-xl border border-slate-200 bg-white p-6 transition hover:shadow-md md:p-8">
          <div class="mb-4 h-1 w-10 rounded-full bg-orange-400"></div>
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="text-lg font-semibold text-slate-800">Faturamento por consultor</h3>
              <p class="mt-1 text-xs text-slate-500">Top 5 consultores por faturamento anual</p>
            </div>
            <span class="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-600">
              Ranking
            </span>
          </div>

          <div v-if="faturamentoPorConsultor.length" class="mt-6 space-y-4">
            <div
              v-for="(item, index) in faturamentoPorConsultor.slice(0, 5)"
              :key="item.nome"
            >
              <div class="mb-1.5 flex items-center justify-between text-sm">
                <div class="flex items-center gap-2.5 truncate">
                  <span
                    class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                    :class="index === 0 ? 'bg-orange-500 text-white' : 'bg-orange-50 text-orange-600'"
                  >
                    {{ index + 1 }}
                  </span>
                  <span class="truncate text-slate-700">{{ item.nome }}</span>
                </div>
                <strong class="ml-2 text-slate-900">{{ moeda(item.total) }}</strong>
              </div>
              <div class="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  class="h-full rounded-full bg-orange-400 transition-all duration-500"
                  :style="{ width: percentual(item.total, maiorConsultor) + '%' }"
                ></div>
              </div>
            </div>
          </div>
          <p v-else class="mt-6 text-sm text-slate-400">
            Sem dados de consultores disponíveis.
          </p>
        </div>
      </section>

      <!-- Diagnóstico de qualidade -->
      <section class="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-6 md:p-8">
        <div class="mb-4 h-1 w-10 rounded-full bg-orange-400"></div>
        <h2 class="text-lg font-semibold text-slate-800">Diagnóstico de qualidade da base</h2>

        <div
          v-if="store.alertasQualidade.length"
          class="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-5"
        >
          <p class="mb-2 text-sm font-semibold text-amber-800">
            Foram identificados alertas:
          </p>
          <ul class="list-inside list-disc space-y-1.5 text-sm text-amber-700">
            <li v-for="(alerta, i) in store.alertasQualidade" :key="i">
              {{ alerta }}
            </li>
          </ul>
        </div>

        <p v-else class="mt-3 text-sm text-slate-500">
          Nenhum alerta de qualidade foi informado pela API.
        </p>

        <div class="mt-6 flex justify-end">
          <router-link
            to="/relatorios"
            class="rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 hover:shadow-md"
          >
            Acessar relatórios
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
import { computed, onMounted } from "vue";
import { useDadosStore } from "@/stores/DadosStore";
import { useUsuario } from "@/services/useUsuario";

const store = useDadosStore();
const { ehAdmin } = useUsuario();

const coresLaranja = [
  "#f97316", // orange-500
  "#fb923c", // orange-400
  "#ea580c", // orange-600
  "#fdba74", // orange-300
  "#c2410c", // orange-700
  "#fed7aa", // orange-200
];

onMounted(() => {
  store.carregarDashboard();
});

const registros = computed(() => store.registrosFiltrados);

function moeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function moedaCompacta(valor) {
  const num = Number(valor || 0);
  if (num >= 1_000_000) return `R$ ${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `R$ ${(num / 1_000).toFixed(0)}k`;
  return moeda(num);
}

function converterNumero(valor) {
  if (typeof valor === "number") return valor;

  const texto = String(valor ?? "").trim();
  if (!texto) return 0;

  const limpo = texto.replace(/[R$\s]/g, "");
  const normalizado = limpo.includes(",")
    ? limpo.replace(/\./g, "").replace(",", ".")
    : limpo;

  const numero = Number(normalizado);
  return Number.isFinite(numero) ? numero : 0;
}

function percentual(valor, maximo) {
  return Math.min(100, (valor / (maximo || 1)) * 100);
}

function agrupar(campo, campoSoma = null) {
  const grupos = {};

  registros.value.forEach((item) => {
    const nome = item[campo] || "Não informado";
    const incremento = campoSoma ? converterNumero(item[campoSoma]) : 1;
    grupos[nome] = (grupos[nome] || 0) + incremento;
  });

  return Object.entries(grupos)
    .map(([nome, total]) => ({ nome, total }))
    .sort((a, b) => b.total - a.total);
}

const totalClientes = computed(() => {
  const codigos = registros.value
    .map((item) => item.codigo_cliente || item.nome_cliente)
    .filter(Boolean);

  return new Set(codigos).size;
});

const faturamentoTotal = computed(() =>
  registros.value.reduce(
    (total, item) => total + converterNumero(item.faturamento_anual),
    0
  )
);

const faturamentoMedio = computed(() =>
  registros.value.length
    ? faturamentoTotal.value / registros.value.length
    : 0
);

const dadosSegmentos = computed(() => agrupar("segmento"));
const dadosNiveis = computed(() => agrupar("nivel_cliente"));
const faturamentoPorSegmento = computed(() => agrupar("segmento", "faturamento_anual"));
const faturamentoPorConsultor = computed(() => agrupar("consultor", "faturamento_anual"));

const maiorSegmento = computed(() =>
  Math.max(1, ...dadosSegmentos.value.map((item) => item.total))
);

const maiorFaturamento = computed(() =>
  Math.max(1, ...faturamentoPorSegmento.value.map((item) => item.total))
);

const maiorConsultor = computed(() =>
  Math.max(1, ...faturamentoPorConsultor.value.map((item) => item.total))
);

const fatiasRosca = computed(() => {
  const totalGeral = dadosNiveis.value.reduce((acc, item) => acc + item.total, 0);
  if (!totalGeral) return [];

  let acumulado = 0;
  return dadosNiveis.value.map((item) => {
    const porcentagem = (item.total / totalGeral) * 100;
    const fatia = {
      ...item,
      porcentagem,
      offset: acumulado,
    };
    acumulado += porcentagem;
    return fatia;
  });
});

const niveis = computed(() =>
  [...new Set(store.registros.map((item) => item.nivel_cliente).filter(Boolean))]
);

const segmentos = computed(() =>
  [...new Set(store.registros.map((item) => item.segmento).filter(Boolean))]
);

const segmentoPrincipal = computed(
  () => dadosSegmentos.value[0]?.nome || store.kpis.concentracaoSegmento || "-"
);

const servicoPrincipal = computed(
  () => store.kpis.servicoMaisContratado || "-"
);

function limparFiltros() {
  store.filtros.nivel = "";
  store.filtros.segmento = "";
  store.filtros.consultor = "";
}
</script>


<template>
  <div class="min-h-screen bg-slate-50 text-slate-800">
    <header class="border-b bg-white px-8 py-5">
      <div class="mx-auto flex max-w-7xl items-center justify-between">
        <h1 class="text-xl font-bold">Insights Estratégicos</h1>
        <router-link to="/upload" class="text-sm text-orange-500 hover:text-orange-600">
          Importar planilha
        </router-link>
      </div>
    </header>

    <main class="mx-auto max-w-7xl space-y-8 px-6 py-10">
      <div>
        <h2 class="text-2xl font-bold">Dashboard Comercial</h2>
        <p class="mt-2 text-sm text-slate-500">
          Acompanhe os indicadores e o desempenho da carteira de clientes.
        </p>
      </div>

      <!-- Filtros -->
      <section class="rounded-xl border bg-white p-6">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="font-semibold">Filtros</h3>
          <button
            @click="limparFiltros"
            class="text-sm font-medium text-orange-500 hover:text-orange-600"
          >
            Limpar filtros
          </button>
        </div>

        <div class="grid gap-4 md:grid-cols-3">
          <div>
            <label class="mb-2 block text-sm text-slate-500">Nível do cliente</label>
            <select v-model="store.filtros.nivel" class="w-full rounded-lg border p-3 text-sm">
              <option value="">Todos</option>
              <option v-for="nivel in niveis" :key="nivel" :value="nivel">
                {{ nivel }}
              </option>
            </select>
          </div>

          <div>
            <label class="mb-2 block text-sm text-slate-500">Segmento</label>
            <select v-model="store.filtros.segmento" class="w-full rounded-lg border p-3 text-sm">
              <option value="">Todos</option>
              <option v-for="segmento in segmentos" :key="segmento" :value="segmento">
                {{ segmento }}
              </option>
            </select>
          </div>

          <div>
            <label class="mb-2 block text-sm text-slate-500">Consultor</label>
            <input
              v-model="store.filtros.consultor"
              type="text"
              placeholder="Pesquisar consultor"
              class="w-full rounded-lg border p-3 text-sm"
            />
          </div>
        </div>
      </section>

      <!-- Indicadores -->
      <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div class="rounded-xl border bg-white p-6">
          <p class="text-sm text-slate-500">Total de clientes</p>
          <p class="mt-3 text-3xl font-bold">{{ totalClientes }}</p>
        </div>

        <div class="rounded-xl border bg-white p-6">
          <p class="text-sm text-slate-500">Faturamento total</p>
          <p class="mt-3 text-2xl font-bold text-emerald-600">
            {{ moeda(faturamentoTotal) }}
          </p>
        </div>

        <div class="rounded-xl border bg-white p-6">
          <p class="text-sm text-slate-500">Faturamento médio</p>
          <p class="mt-3 text-2xl font-bold text-blue-600">
            {{ moeda(faturamentoMedio) }}
          </p>
        </div>

        <div class="rounded-xl border bg-white p-6">
          <p class="text-sm text-slate-500">Serviço mais contratado</p>
          <p class="mt-3 text-xl font-bold text-orange-500">
            {{ servicoPrincipal }}
          </p>
        </div>
      </section>

      <!-- Destaques -->
      <section class="grid gap-4 md:grid-cols-2">
        <div class="rounded-xl border bg-white p-6">
          <p class="text-sm text-slate-500">Segmento dominante</p>
          <p class="mt-2 text-xl font-bold text-emerald-600">
            {{ segmentoPrincipal }}
          </p>
        </div>

        <div class="rounded-xl border bg-white p-6">
          <p class="text-sm text-slate-500">Registros após filtros</p>
          <p class="mt-2 text-xl font-bold">{{ registros.length }}</p>
        </div>
      </section>

      <!-- Gráficos -->
      <section class="grid gap-6 lg:grid-cols-2">
        <div class="rounded-xl border bg-white p-6">
          <h3 class="font-semibold">Clientes por segmento</h3>
          <p class="mt-1 text-xs text-slate-500">Quantidade de registros por segmento</p>

          <div v-if="dadosSegmentos.length" class="mt-6 space-y-5">
            <div v-for="item in dadosSegmentos" :key="item.nome">
              <div class="mb-2 flex justify-between text-sm">
                <span>{{ item.nome }}</span>
                <strong>{{ item.total }}</strong>
              </div>
              <div class="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  class="h-full rounded-full bg-blue-500"
                  :style="{ width: percentual(item.total, maiorSegmento) + '%' }"
                ></div>
              </div>
            </div>
          </div>
          <p v-else class="mt-6 text-sm text-slate-400">
            Não há dados de segmentos disponíveis.
          </p>
        </div>

        <div class="rounded-xl border bg-white p-6">
          <h3 class="font-semibold">Clientes por nível</h3>
          <p class="mt-1 text-xs text-slate-500">Distribuição da carteira</p>

          <div v-if="dadosNiveis.length" class="mt-6 space-y-5">
            <div v-for="item in dadosNiveis" :key="item.nome">
              <div class="mb-2 flex justify-between text-sm">
                <span>{{ item.nome }}</span>
                <strong>{{ item.total }}</strong>
              </div>
              <div class="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  class="h-full rounded-full bg-orange-500"
                  :style="{ width: percentual(item.total, maiorNivel) + '%' }"
                ></div>
              </div>
            </div>
          </div>
          <p v-else class="mt-6 text-sm text-slate-400">
            Não há dados de níveis disponíveis.
          </p>
        </div>

        <div class="rounded-xl border bg-white p-6 lg:col-span-2">
          <h3 class="font-semibold">Faturamento por segmento</h3>
          <p class="mt-1 text-xs text-slate-500">
            Soma do faturamento anual dos registros filtrados
          </p>

          <div v-if="faturamentoPorSegmento.length" class="mt-6 space-y-5">
            <div v-for="item in faturamentoPorSegmento" :key="item.nome">
              <div class="mb-2 flex flex-wrap justify-between gap-2 text-sm">
                <span>{{ item.nome }}</span>
                <strong>{{ moeda(item.total) }}</strong>
              </div>
              <div class="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  class="h-full rounded-full bg-emerald-500"
                  :style="{ width: percentual(item.total, maiorFaturamento) + '%' }"
                ></div>
              </div>
            </div>
          </div>
          <p v-else class="mt-6 text-sm text-slate-400">
            Não há informações de faturamento disponíveis.
          </p>
        </div>
      </section>

      <!-- Qualidade -->
      <section class="rounded-xl border bg-white p-6">
        <h3 class="font-semibold">Diagnóstico de qualidade da base</h3>

        <div
          v-if="store.alertasQualidade.length"
          class="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-5"
        >
          <p class="mb-3 text-sm font-semibold text-amber-800">
            Foram identificados alertas:
          </p>
          <ul class="list-inside list-disc space-y-2 text-sm text-amber-700">
            <li v-for="(alerta, i) in store.alertasQualidade" :key="i">
              {{ alerta }}
            </li>
          </ul>
        </div>

        <p v-else class="mt-4 text-sm text-slate-500">
          Nenhum alerta de qualidade foi informado pela API.
        </p>
      </section>

      <div v-if="!registros.length" class="rounded-xl border bg-white p-8 text-center">
        <p class="font-medium">Nenhum registro encontrado.</p>
        <p class="mt-2 text-sm text-slate-500">
          Importe uma planilha ou altere os filtros para visualizar os indicadores.
        </p>
      </div>

      <div class="flex justify-end">
        <router-link
          to="/relatorios"
          class="rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600"
        >
          Acessar relatórios
        </router-link>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted } from "vue";
import { useDadosStore } from "@/stores/DadosStore";

const store = useDadosStore();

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

const totalClientes = computed(() => {
  const codigos = registros.value.map(
    item => item.codigo_cliente || item.nome_cliente
  ).filter(Boolean);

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

function agrupar(campo) {
  const grupos = {};

  registros.value.forEach(item => {
    const nome = item[campo] || "Não informado";
    grupos[nome] = (grupos[nome] || 0) + 1;
  });

  return Object.entries(grupos)
    .map(([nome, total]) => ({ nome, total }))
    .sort((a, b) => b.total - a.total);
}

const dadosSegmentos = computed(() => agrupar("segmento"));
const dadosNiveis = computed(() => agrupar("nivel_cliente"));

const maiorSegmento = computed(() =>
  Math.max(1, ...dadosSegmentos.value.map(item => item.total))
);

const maiorNivel = computed(() =>
  Math.max(1, ...dadosNiveis.value.map(item => item.total))
);

const niveis = computed(() =>
  [...new Set(store.registros.map(item => item.nivel_cliente).filter(Boolean))]
);

const segmentos = computed(() =>
  [...new Set(store.registros.map(item => item.segmento).filter(Boolean))]
);

const segmentoPrincipal = computed(() =>
  dadosSegmentos.value[0]?.nome || store.kpis.concentracaoSegmento || "-"
);

const servicoPrincipal = computed(() =>
  store.kpis.servicoMaisContratado || "-"
);

const faturamentoPorSegmento = computed(() => {
  const grupos = {};

  registros.value.forEach(item => {
    const nome = item.segmento || "Não informado";
    grupos[nome] = (grupos[nome] || 0) +
      converterNumero(item.faturamento_anual);
  });

  return Object.entries(grupos)
    .map(([nome, total]) => ({ nome, total }))
    .sort((a, b) => b.total - a.total);
});

const maiorFaturamento = computed(() =>
  Math.max(1, ...faturamentoPorSegmento.value.map(item => item.total))
);

function percentual(valor, maximo) {
  return Math.min(100, (valor / maximo) * 100);
}

function limparFiltros() {
  store.filtros.nivel = "";
  store.filtros.segmento = "";
  store.filtros.consultor = "";
}
</script>

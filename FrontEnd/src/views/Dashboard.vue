<script setup>
import { onMounted } from "vue";
import { useDashboardStore } from "@/stores/dashboard";
import { data, moeda, moedaCompacta, numero } from "@/utils/formatacao";
import PageHeader from "@/components/PageHeader.vue";
import StatCard from "@/components/StatCard.vue";
import AlertMessage from "@/components/AlertMessage.vue";
import EmptyState from "@/components/EmptyState.vue";
import LoadingSpinner from "@/components/LoadingSpinner.vue";
import FiltrosCarteira from "@/components/FiltrosCarteira.vue";
import ChartCard from "@/components/graficos/ChartCard.vue";
import BarList from "@/components/graficos/BarList.vue";
import DonutChart from "@/components/graficos/DonutChart.vue";
import ColumnChart from "@/components/graficos/ColumnChart.vue";

const store = useDashboardStore();
onMounted(() => store.carregar());

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const rotuloMes = (aaaamm) => `${MESES[Number(aaaamm.slice(5, 7)) - 1]}/${aaaamm.slice(2, 4)}`;
</script>

<template>
  <div class="container-app py-8 sm:py-12">
    <PageHeader
      selo="Dashboard Comercial"
      titulo="Análise e desempenho da carteira"
      :descricao="store.lote ? `Dados da importação de ${data(store.lote.enviadoEm, { comHora: true })} (${store.lote.arquivoNome}).` : 'Indicadores e gráficos gerados a partir das planilhas importadas.'"
    >
      <button type="button" class="btn-secundario" :disabled="store.carregando" @click="store.carregar({ forcar: true })">
        {{ store.carregando ? "Atualizando..." : "Atualizar" }}
      </button>
      <RouterLink to="/upload" class="btn-primario">Importar planilha</RouterLink>
    </PageHeader>

    <AlertMessage v-if="store.erro" class="mt-6">{{ store.erro }}</AlertMessage>

    <LoadingSpinner v-if="store.carregando && !store.carregado" texto="Carregando dados da carteira..." />

    <EmptyState
      v-else-if="store.carregado && !store.registros.length"
      class="mt-8"
      titulo="Nenhuma importação processada ainda"
      descricao="Importe uma planilha validada para gerar os indicadores e gráficos."
    >
      <RouterLink to="/upload" class="btn-primario">Importar planilha</RouterLink>
    </EmptyState>

    <template v-else-if="store.registros.length">
      <FiltrosCarteira class="mt-8" />

      <section class="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        <StatCard rotulo="Clientes" :valor="numero(store.kpis.totalClientes)" :dica="store.temFiltro ? `de ${store.registros.length} no total` : ''" />
        <StatCard rotulo="Faturamento total" :valor="moedaCompacta(store.kpis.faturamentoTotal)" cor="text-emerald-600" barra="bg-orange-500" :dica="moeda(store.kpis.faturamentoTotal)" />
        <StatCard rotulo="Faturamento médio" :valor="moedaCompacta(store.kpis.faturamentoMedio)" cor="text-slate-800" barra="bg-orange-300" :dica="`Mediana: ${moedaCompacta(store.kpis.mediana)}`" />
        <StatCard rotulo="Serviço mais contratado" :valor="store.kpis.servicoPrincipal" cor="text-orange-500" barra="bg-orange-500" :dica="`Segmento líder: ${store.kpis.segmentoPrincipal}`" />
      </section>

      <EmptyState v-if="!store.registrosFiltrados.length" class="mt-8" titulo="Nenhum cliente com esses filtros" descricao="Ajuste ou limpe os filtros para ver os gráficos.">
        <button type="button" class="btn-secundario" @click="store.limparFiltros()">Limpar filtros</button>
      </EmptyState>

      <section v-else class="mt-8 grid gap-5 sm:gap-6 lg:grid-cols-2">
        <ChartCard titulo="Clientes por segmento" descricao="Quantidade de clientes em cada segmento" selo="Barras" :vazio="!store.clientesPorSegmento.length">
          <BarList :itens="store.clientesPorSegmento" />
        </ChartCard>

        <ChartCard titulo="Clientes por nível" descricao="Distribuição proporcional da carteira" selo="Rosca" :vazio="!store.clientesPorNivel.length">
          <DonutChart :itens="store.clientesPorNivel" rotulo-centro="clientes" />
        </ChartCard>

        <ChartCard titulo="Faturamento por segmento" descricao="Soma do faturamento anual" selo="Colunas" :vazio="!store.faturamentoPorSegmento.length">
          <ColumnChart :itens="store.faturamentoPorSegmento" :formatar="moedaCompacta" :limite="6" />
        </ChartCard>

        <ChartCard titulo="Faturamento por consultor" descricao="Top 5 consultores" selo="Ranking" :vazio="!store.faturamentoPorConsultor.length">
          <BarList :itens="store.faturamentoPorConsultor" :formatar="moeda" :limite="5" ranking />
        </ChartCard>

        <ChartCard titulo="Serviços contratados" descricao="Clientes que contrataram cada serviço" selo="Barras" :vazio="!store.servicosPorCliente.length">
          <BarList :itens="store.servicosPorCliente" :limite="6" />
        </ChartCard>

        <ChartCard titulo="Contratações por mês" descricao="Últimos 12 meses com contratação" selo="Colunas" :vazio="!store.contratacoesPorMes.length">
          <ColumnChart :itens="store.contratacoesPorMes" :rotular="rotuloMes" :limite="12" />
        </ChartCard>
      </section>

      <section class="mt-8 grid gap-5 sm:gap-6 lg:grid-cols-3">
        <div class="card lg:col-span-2">
          <div class="card-barra"></div>
          <h2 class="text-lg font-semibold text-slate-800">Insights da carteira</h2>
          <p class="mt-1 text-xs text-slate-500">Gerados pela análise estatística (considera toda a importação, sem filtros)</p>
          <ul v-if="store.insights.length" class="mt-5 space-y-3">
            <li v-for="(frase, i) in store.insights" :key="i" class="flex gap-3 text-sm leading-6 text-slate-700">
              <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500"></span>
              {{ frase }}
            </li>
          </ul>
          <p v-else class="mt-4 text-sm text-slate-400">Nenhum insight disponível.</p>
        </div>

        <div class="rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6 md:p-8">
          <div class="card-barra"></div>
          <h2 class="text-lg font-semibold text-slate-800">Qualidade da base</h2>
          <dl v-if="store.qualidade" class="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div><dt class="text-xs text-slate-500">Recebidas</dt><dd class="text-lg font-bold text-slate-900">{{ store.qualidade.linhasRecebidas }}</dd></div>
            <div><dt class="text-xs text-slate-500">Válidas</dt><dd class="text-lg font-bold text-emerald-600">{{ store.qualidade.linhasValidas }}</dd></div>
            <div><dt class="text-xs text-slate-500">Inválidas</dt><dd class="text-lg font-bold text-red-600">{{ store.qualidade.linhasInvalidas }}</dd></div>
            <div><dt class="text-xs text-slate-500">Segmentos corrigidos</dt><dd class="text-lg font-bold text-orange-600">{{ store.qualidade.correcoesSegmento }}</dd></div>
          </dl>
          <ul v-if="store.qualidade?.avisos?.length" class="mt-5 list-inside list-disc space-y-1.5 text-sm text-amber-700">
            <li v-for="(aviso, i) in store.qualidade.avisos" :key="i">{{ aviso }}</li>
          </ul>
          <RouterLink to="/relatorios" class="btn-primario mt-6 w-full">Acessar relatórios</RouterLink>
        </div>
      </section>
    </template>
  </div>
</template>

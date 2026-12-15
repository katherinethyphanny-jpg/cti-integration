import { defineStore } from "pinia";
import { computed, reactive, ref } from "vue";
import api, { mensagemDeErro } from "@/services/api";
import { normalizar, paraNumero } from "@/utils/formatacao";

const ORDEM_NIVEIS = ["A", "B", "C", "Ouro", "Prata", "Bronze"];

/** Agrupa registros por um campo (contando ou somando outro campo), do maior para o menor. */
function agrupar(registros, chave, somar = null) {
  const grupos = new Map();
  registros.forEach((r) => {
    const nome = (typeof chave === "function" ? chave(r) : r[chave]) || "Não informado";
    grupos.set(nome, (grupos.get(nome) ?? 0) + (somar ? paraNumero(r[somar]) : 1));
  });
  return [...grupos].map(([nome, total]) => ({ nome, total })).sort((a, b) => b.total - a.total);
}

function servicosDe(registro) {
  return String(registro.servicos_contratados ?? "")
    .split(/[;,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Dados da carteira: vêm do último lote processado (GET /api/dashboard). */
export const useDashboardStore = defineStore("dashboard", () => {
  const registros = ref([]);
  const estatisticas = ref(null);
  const lote = ref(null);
  const lotes = ref([]);
  const carregando = ref(false);
  const carregado = ref(false);
  const erro = ref("");
  const filtros = reactive({ nivel: "", segmento: "", consultor: "", busca: "" });

  // ---------------------------------------------------------------- filtros
  const registrosFiltrados = computed(() => {
    const consultor = normalizar(filtros.consultor);
    const busca = normalizar(filtros.busca);
    return registros.value.filter(
      (r) =>
        (!filtros.nivel || r.nivel_cliente === filtros.nivel) &&
        (!filtros.segmento || r.segmento === filtros.segmento) &&
        (!consultor || normalizar(r.consultor).includes(consultor)) &&
        (!busca ||
          normalizar(r.nome_cliente).includes(busca) ||
          normalizar(r.codigo_cliente).includes(busca) ||
          normalizar(r.cidade).includes(busca))
    );
  });

  const temFiltro = computed(() => Object.values(filtros).some(Boolean));

  const opcoes = computed(() => {
    const unicos = (campo) => [...new Set(registros.value.map((r) => r[campo]).filter(Boolean))];
    const niveis = unicos("nivel_cliente").sort(
      (a, b) => (ORDEM_NIVEIS.indexOf(a) + 1 || 99) - (ORDEM_NIVEIS.indexOf(b) + 1 || 99)
    );
    return {
      niveis,
      segmentos: unicos("segmento").sort((a, b) => a.localeCompare(b, "pt-BR")),
      consultores: unicos("consultor").sort((a, b) => a.localeCompare(b, "pt-BR")),
    };
  });

  // ---------------------------------------------------------------- indicadores (respeitam os filtros)
  const kpis = computed(() => {
    const lista = registrosFiltrados.value;
    const total = lista.reduce((s, r) => s + paraNumero(r.faturamento_anual), 0);
    const valores = lista.map((r) => paraNumero(r.faturamento_anual)).sort((a, b) => a - b);
    const meio = Math.floor(valores.length / 2);
    const mediana = !valores.length ? 0 : valores.length % 2 ? valores[meio] : (valores[meio - 1] + valores[meio]) / 2;
    return {
      totalClientes: new Set(lista.map((r) => r.codigo_cliente)).size,
      faturamentoTotal: total,
      faturamentoMedio: lista.length ? total / lista.length : 0,
      mediana,
      servicoPrincipal: servicosPorCliente.value[0]?.nome ?? "-",
      segmentoPrincipal: clientesPorSegmento.value[0]?.nome ?? "-",
    };
  });

  const clientesPorSegmento = computed(() => agrupar(registrosFiltrados.value, "segmento"));
  const faturamentoPorSegmento = computed(() => agrupar(registrosFiltrados.value, "segmento", "faturamento_anual"));
  const faturamentoPorConsultor = computed(() => agrupar(registrosFiltrados.value, "consultor", "faturamento_anual"));
  const clientesPorNivel = computed(() =>
    agrupar(registrosFiltrados.value, "nivel_cliente").sort(
      (a, b) => (ORDEM_NIVEIS.indexOf(a.nome) + 1 || 99) - (ORDEM_NIVEIS.indexOf(b.nome) + 1 || 99)
    )
  );
  const servicosPorCliente = computed(() => {
    const longo = registrosFiltrados.value.flatMap((r) => servicosDe(r).map((s) => ({ servico: s })));
    return agrupar(longo, "servico");
  });
  const contratacoesPorMes = computed(() =>
    agrupar(registrosFiltrados.value, (r) => String(r.data_contratacao ?? "").slice(0, 7))
      .filter((m) => /^\d{4}-\d{2}$/.test(m.nome))
      .sort((a, b) => a.nome.localeCompare(b.nome))
      .slice(-12)
  );

  const insights = computed(() => estatisticas.value?.insights ?? []);
  const qualidade = computed(() => estatisticas.value?.qualidade ?? null);
  const correlacao = computed(() => estatisticas.value?.correlacao ?? null);

  // ---------------------------------------------------------------- ações
  async function carregar({ forcar = false } = {}) {
    if (carregando.value || (carregado.value && !forcar)) return;
    carregando.value = true;
    erro.value = "";
    try {
      const { data } = await api.get("/api/dashboard");
      registros.value = data.registros ?? [];
      estatisticas.value = data.estatisticas ?? null;
      lote.value = data.lote ?? null;
      carregado.value = true;
    } catch (e) {
      erro.value = mensagemDeErro(e, "Não foi possível carregar o dashboard.");
    } finally {
      carregando.value = false;
    }
  }

  async function carregarLotes() {
    try {
      const { data } = await api.get("/api/lotes");
      lotes.value = data;
    } catch (e) {
      erro.value = mensagemDeErro(e, "Não foi possível carregar o histórico de importações.");
    }
  }

  /** Chamado depois de uma nova importação: a próxima visita recarrega os dados. */
  function invalidar() {
    carregado.value = false;
  }

  function limparFiltros() {
    Object.assign(filtros, { nivel: "", segmento: "", consultor: "", busca: "" });
  }

  function resetar() {
    registros.value = [];
    estatisticas.value = null;
    lote.value = null;
    lotes.value = [];
    carregado.value = false;
    limparFiltros();
  }

  return {
    registros, estatisticas, lote, lotes, carregando, carregado, erro, filtros,
    registrosFiltrados, temFiltro, opcoes, kpis,
    clientesPorSegmento, faturamentoPorSegmento, faturamentoPorConsultor, clientesPorNivel,
    servicosPorCliente, contratacoesPorMes, insights, qualidade, correlacao,
    carregar, carregarLotes, invalidar, limparFiltros, resetar,
  };
});

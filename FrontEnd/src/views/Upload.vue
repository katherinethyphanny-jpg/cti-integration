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
      <div>
        <span
          class="inline-block rounded-full bg-orange-50 px-4 py-1.5 text-xs font-medium text-orange-600"
        >
          ETL &amp; Qualidade de Dados
        </span>
        <h1 class="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
          Importação e validação de dados
        </h1>
        <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-500 md:text-base">
          Envie sua planilha para identificar campos vazios, datas inválidas, duplicidades e erros de digitação.
        </p>
      </div>

      <!-- Seleção de arquivo -->
      <section class="mt-8 rounded-xl border border-slate-200 bg-white p-6 md:p-8">
        <div class="mb-5 h-1 w-10 rounded-full bg-orange-400"></div>

        <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 class="text-lg font-semibold text-slate-800">Selecionar planilha</h2>
            <p class="mt-1 text-sm text-slate-500">
              Formatos aceitos: <strong class="font-medium text-slate-700">XLSX</strong> e
              <strong class="font-medium text-slate-700">XLS</strong>.
            </p>
          </div>
          <span class="w-fit rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
            Validação automática
          </span>
        </div>

        <div class="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-6 transition hover:border-orange-400 hover:bg-orange-50/20">
          <input
            ref="inputArquivo"
            type="file"
            accept=".xlsx,.xls"
            class="block w-full text-sm text-slate-600 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-orange-500 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-white file:transition hover:file:bg-orange-600"
            @change="selecionarArquivo"
          />

          <p v-if="uploadStore.arquivo" class="mt-4 text-sm text-slate-700">
            Arquivo selecionado:
            <strong class="font-semibold text-orange-600">{{ uploadStore.arquivo.name }}</strong>
          </p>
        </div>

        <p v-if="uploadStore.carregando" class="mt-4 text-sm font-medium text-orange-600">
          Analisando planilha...
        </p>

        <p
          v-if="uploadStore.erro || erroEnvio"
          class="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {{ erroEnvio || uploadStore.erro }}
        </p>
      </section>

      <!-- Resultados da validação -->
      <template v-if="uploadStore.dados.length > 0">
        <!-- Cards de resumo -->
        <section class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div class="rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-md">
            <div class="mb-4 h-1 w-10 rounded-full bg-orange-400"></div>
            <p class="text-sm text-slate-500">Registros encontrados</p>
            <p class="mt-2 text-3xl font-bold text-slate-900">
              {{ uploadStore.dados.length }}
            </p>
          </div>

          <div class="rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-md">
            <div class="mb-4 h-1 w-10 rounded-full bg-red-400"></div>
            <p class="text-sm text-slate-500">Problemas identificados</p>
            <p class="mt-2 text-3xl font-bold text-red-600">
              {{ problemasConsolidados.length }}
            </p>
          </div>

          <div class="rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-md">
            <div class="mb-4 h-1 w-10 rounded-full bg-orange-500"></div>
            <p class="text-sm text-slate-500">Linhas com problemas</p>
            <p class="mt-2 text-3xl font-bold text-orange-500">
              {{ linhasComProblemaCount }}
            </p>
          </div>

          <div class="rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-md">
            <div class="mb-4 h-1 w-10 rounded-full bg-emerald-500"></div>
            <p class="text-sm text-slate-500">Linhas sem problemas</p>
            <p class="mt-2 text-3xl font-bold text-emerald-600">
              {{ linhasValidas.length }}
            </p>
          </div>
        </section>

        <!-- Resumo por categoria de erro -->
        <section class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div class="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <span class="text-xs font-medium text-slate-500">Campos vazios</span>
            <p class="mt-1 text-xl font-bold text-slate-800">{{ contagemCategorias.vazio }}</p>
          </div>
          <div class="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <span class="text-xs font-medium text-slate-500">Datas inválidas</span>
            <p class="mt-1 text-xl font-bold text-slate-800">{{ contagemCategorias.data }}</p>
          </div>
          <div class="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <span class="text-xs font-medium text-slate-500">Duplicidades</span>
            <p class="mt-1 text-xl font-bold text-slate-800">{{ contagemCategorias.duplicidade }}</p>
          </div>
          <div class="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <span class="text-xs font-medium text-slate-500">Erros de digitação</span>
            <p class="mt-1 text-xl font-bold text-slate-800">{{ contagemCategorias.digitacao }}</p>
          </div>
        </section>

        <!-- Relatório de validação -->
        <section class="mt-8 rounded-xl border border-slate-200 bg-white p-6 md:p-8">
          <div class="mb-4 h-1 w-10 rounded-full bg-orange-400"></div>

          <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 class="text-lg font-semibold text-slate-800">Relatório de validação</h2>
              <p class="mt-1 text-xs text-slate-500">
                Detalhamento de inconsistências encontradas na planilha
              </p>
            </div>

            <div class="flex flex-wrap gap-2">
              <button
                v-for="filtro in filtrosTipo"
                :key="filtro.valor"
                type="button"
                @click="tipoSelecionado = filtro.valor"
                class="rounded-lg px-3 py-1.5 text-xs font-medium transition"
                :class="
                  tipoSelecionado === filtro.valor
                    ? 'bg-orange-500 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-orange-300 hover:text-orange-600'
                "
              >
                {{ filtro.rotulo }}
              </button>
            </div>
          </div>

          <div
            v-if="problemasFiltrados.length === 0"
            class="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm font-medium text-emerald-700"
          >
            Nenhum problema encontrado para este filtro!
          </div>

          <div v-else class="mt-5 overflow-x-auto rounded-xl border border-slate-200">
            <table class="w-full text-left text-sm">
              <thead class="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
                <tr>
                  <th class="px-4 py-3.5 font-semibold">Linha</th>
                  <th class="px-4 py-3.5 font-semibold">Tipo</th>
                  <th class="px-4 py-3.5 font-semibold">Coluna</th>
                  <th class="px-4 py-3.5 font-semibold">Valor encontrado</th>
                  <th class="px-4 py-3.5 font-semibold">Problema</th>
                  <th class="px-4 py-3.5 font-semibold">O que corrigir</th>
                </tr>
              </thead>

              <tbody class="divide-y divide-slate-100">
                <tr
                  v-for="(problema, indice) in problemasFiltrados"
                  :key="indice"
                  class="transition hover:bg-orange-50/30"
                >
                  <td class="px-4 py-3.5 font-medium text-slate-700">{{ problema.linha }}</td>
                  <td class="px-4 py-3.5">
                    <span
                      class="inline-block rounded-full px-2.5 py-0.5 text-xs font-medium"
                      :class="badgeTipo(problema.tipo)"
                    >
                      {{ labelTipo(problema.tipo) }}
                    </span>
                  </td>
                  <td class="px-4 py-3.5 font-medium text-slate-800">{{ problema.coluna }}</td>
                  <td class="px-4 py-3.5 font-medium text-red-600">
                    {{ problema.valor !== "" && problema.valor !== null && problema.valor !== undefined ? problema.valor : "Vazio" }}
                  </td>
                  <td class="px-4 py-3.5 text-slate-600">{{ problema.mensagem }}</td>
                  <td class="px-4 py-3.5 font-medium text-orange-600">
                    {{ problema.sugestao }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- Pré-visualização da planilha -->
        <section class="mt-8 rounded-xl border border-slate-200 bg-white p-6 md:p-8">
          <div class="mb-4 h-1 w-10 rounded-full bg-orange-400"></div>
          <h2 class="text-lg font-semibold text-slate-800">Pré-visualização da planilha</h2>
          <p class="mt-1 text-xs text-slate-500">
            Exibindo as 5 primeiras linhas carregadas
          </p>

          <div class="mt-4 overflow-x-auto rounded-xl border border-slate-200">
            <table class="w-full text-left text-sm">
              <thead class="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
                <tr>
                  <th
                    v-for="coluna in colunas"
                    :key="coluna"
                    class="px-4 py-3.5 font-semibold"
                  >
                    {{ coluna }}
                  </th>
                </tr>
              </thead>

              <tbody class="divide-y divide-slate-100">
                <tr
                  v-for="(linha, indice) in uploadStore.dados.slice(0, 5)"
                  :key="indice"
                  class="transition hover:bg-slate-50"
                >
                  <td
                    v-for="coluna in colunas"
                    :key="coluna"
                    class="px-4 py-3.5 text-slate-700"
                  >
                    {{ linha[coluna] ?? "-" }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- Confirmar importação -->
        <section class="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-6 md:p-8">
          <div class="mb-4 h-1 w-10 rounded-full bg-orange-400"></div>
          <h2 class="text-lg font-semibold text-slate-800">Confirmar importação</h2>

          <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Somente as <strong class="font-semibold text-slate-800">{{ linhasValidas.length }}</strong> linhas sem
            problemas serão enviadas. As linhas com problemas ficam de fora
            até serem corrigidas na planilha.
          </p>

          <div class="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              :disabled="confirmando || !linhasValidas.length"
              class="rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
              @click="confirmar"
            >
              {{ confirmando ? "Enviando..." : "Enviar linhas válidas e ir ao Dashboard" }}
            </button>

            <router-link
              to="/dashboard"
              class="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-orange-400 hover:text-orange-600"
            >
              Ir para Dashboard
            </router-link>
          </div>

          <div
            v-if="resultado"
            class="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-700"
          >
            Importação concluída: <strong>{{ resultado.enviadasAoEtl ?? linhasValidas.length }}</strong> linha(s) enviada(s).
            <span v-if="resultado.validacao?.linhasComProblema">
              {{ resultado.validacao.linhasComProblema }} linha(s) foram
              recusadas pelo servidor.
            </span>
          </div>
        </section>
      </template>

      <div v-else class="mt-8 flex justify-end">
        <router-link
          to="/dashboard"
          class="rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 hover:shadow-md"
        >
          Ir para Dashboard
        </router-link>
      </div>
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
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useUploadStore } from "../stores/uploadStore";
import { useDadosStore } from "@/stores/DadosStore";
import { useUsuario } from "@/services/useUsuario";

const router = useRouter();
const uploadStore = useUploadStore();
const dadosStore = useDadosStore();
const { ehAdmin } = useUsuario();
const inputArquivo = ref(null);

const confirmando = ref(false);
const erroEnvio = ref("");
const resultado = ref(null);
const tipoSelecionado = ref("todos");

const filtrosTipo = [
  { valor: "todos", rotulo: "Todos" },
  { valor: "vazio", rotulo: "Campos vazios" },
  { valor: "data", rotulo: "Datas inválidas" },
  { valor: "duplicidade", rotulo: "Duplicidades" },
  { valor: "digitacao", rotulo: "Erros de digitação" },
];

const colunas = computed(() => {
  if (!uploadStore.dados.length) return [];
  return Object.keys(uploadStore.dados[0]).filter((c) => !c.startsWith("_"));
});

// --- Funções auxiliares de validação ---
function estaVazio(valor) {
  return valor === null || valor === undefined || String(valor).trim() === "";
}

function normalizarTexto(texto) {
  return String(texto ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function normalizarChaveColuna(coluna) {
  return normalizarTexto(coluna).replace(/[^a-z0-9_]/g, "");
}

function isColunaData(coluna) {
  const nome = normalizarChaveColuna(coluna);
  return (
    nome.includes("data") ||
    nome.startsWith("dt_") ||
    nome.includes("vencimento") ||
    nome.includes("emissao") ||
    nome.includes("cadastro")
  );
}

function isColunaNumerica(coluna) {
  const nome = normalizarChaveColuna(coluna);
  return (
    nome.includes("faturamento") ||
    nome.includes("valor") ||
    nome.includes("receita") ||
    nome.includes("preco") ||
    nome.includes("total") ||
    nome.includes("quantidade") ||
    nome.includes("qtd")
  );
}

function isColunaTextoLivre(coluna) {
  const nome = normalizarChaveColuna(coluna);
  return (
    nome.includes("nome") ||
    nome.includes("cliente") ||
    nome.includes("consultor") ||
    nome.includes("email") ||
    nome.includes("obs") ||
    nome.includes("observacao") ||
    nome.includes("endereco")
  );
}

function validarData(valor) {
  if (valor instanceof Date) {
    const ano = valor.getFullYear();
    return !Number.isNaN(valor.getTime()) && ano >= 1990 && ano <= 2100;
  }

  const texto = String(valor).trim();

  const brMatch = texto.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (brMatch) {
    const dia = Number(brMatch[1]);
    const mes = Number(brMatch[2]);
    const ano = Number(brMatch[3]);
    if (ano < 1990 || ano > 2100 || mes < 1 || mes > 12 || dia < 1 || dia > 31) {
      return false;
    }
    const dataObj = new Date(ano, mes - 1, dia);
    return (
      dataObj.getFullYear() === ano &&
      dataObj.getMonth() === mes - 1 &&
      dataObj.getDate() === dia
    );
  }

  const isoMatch = texto.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/);
  if (isoMatch) {
    const ano = Number(isoMatch[1]);
    const mes = Number(isoMatch[2]);
    const dia = Number(isoMatch[3]);
    if (ano < 1990 || ano > 2100 || mes < 1 || mes > 12 || dia < 1 || dia > 31) {
      return false;
    }
    const dataObj = new Date(ano, mes - 1, dia);
    return (
      dataObj.getFullYear() === ano &&
      dataObj.getMonth() === mes - 1 &&
      dataObj.getDate() === dia
    );
  }

  if (/^\d{5}$/.test(texto)) {
    const serial = Number(texto);
    const dataExcel = new Date(Date.UTC(1899, 11, 30) + serial * 86400000);
    const ano = dataExcel.getUTCFullYear();
    return !Number.isNaN(dataExcel.getTime()) && ano >= 1990 && ano <= 2100;
  }

  return false;
}

function distanciaLevenshtein(a, b) {
  const matriz = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const custo = a[i - 1] === b[j - 1] ? 0 : 1;
      matriz[i][j] = Math.min(
        matriz[i - 1][j] + 1,
        matriz[i][j - 1] + 1,
        matriz[i - 1][j - 1] + custo
      );
    }
  }
  return matriz[a.length][b.length];
}

function sugerirCorrespondencia(valor, candidatos) {
  const limpo = normalizarTexto(valor);
  if (!limpo || limpo.length < 4 || !candidatos.length) return null;

  let melhor = null;
  let menorDistancia = Infinity;

  for (const cand of candidatos) {
    const candLimpo = normalizarTexto(cand);
    if (!candLimpo || candLimpo === limpo || candLimpo.length < 4) continue;
    if (Math.abs(candLimpo.length - limpo.length) > 1) continue;

    const dist = distanciaLevenshtein(limpo, candLimpo);
    if (dist === 1 && dist < menorDistancia) {
      menorDistancia = dist;
      melhor = cand;
    }
  }

  return melhor;
}

function classificarProblema(problema) {
  const texto = `${problema.mensagem || ""} ${problema.sugestao || ""} ${problema.coluna || ""}`.toLowerCase();
  if (texto.includes("duplic")) return "duplicidade";
  if (texto.includes("data")) return "data";
  if (texto.includes("vazi") || texto.includes("obrigat") || texto.includes("ausent") || texto.includes("nulo")) {
    return "vazio";
  }
  return "digitacao";
}

// --- Consolidação de problemas ---
const problemasConsolidados = computed(() => {
  const dados = uploadStore.dados || [];
  if (!dados.length) return [];

  const lista = [];
  const chavesUnicas = new Set();

  function adicionarProblema(item) {
    const chave = `${item.linha}|${item.coluna}|${item.tipo}|${normalizarTexto(item.mensagem)}`;
    if (!chavesUnicas.has(chave)) {
      chavesUnicas.add(chave);
      lista.push(item);
    }
  }

  if (Array.isArray(uploadStore.problemas) && uploadStore.problemas.length > 0) {
    uploadStore.problemas.forEach((p) => {
      adicionarProblema({
        linha: p.linha ?? "-",
        coluna: p.coluna ?? "Geral",
        valor: p.valor ?? "",
        mensagem: p.mensagem ?? "Inconsistência detectada",
        sugestao: p.sugestao ?? "Corrigir registro na planilha",
        tipo: p.tipo || classificarProblema(p),
      });
    });
    return lista;
  }

  const cols = colunas.value;

  const candidatosPorColuna = {};
  cols.forEach((col) => {
    if (isColunaNumerica(col) || isColunaData(col) || isColunaTextoLivre(col)) {
      candidatosPorColuna[col] = [];
      return;
    }
    const freq = {};
    dados.forEach((linha) => {
      const val = String(linha[col] ?? "").trim();
      if (val) freq[val] = (freq[val] || 0) + 1;
    });
    candidatosPorColuna[col] = Object.entries(freq)
      .filter(([, qtd]) => qtd >= 3)
      .map(([val]) => val);
  });

  const linhasVistas = new Map();
  const chavesVistas = new Map();
  const colunaChave = cols.find((c) => {
    const n = normalizarChaveColuna(c);
    return n === "codigo_cliente" || n === "codigocliente" || n === "id" || n === "cpf" || n === "cnpj";
  });

  dados.forEach((linha, idx) => {
    const numeroLinha = linha._linha || idx + 2;

    const assinaturaLinha = cols.map((c) => normalizarTexto(linha[c])).join("|");
    if (assinaturaLinha.replace(/\|/g, "") !== "") {
      if (linhasVistas.has(assinaturaLinha)) {
        const linhaOriginal = linhasVistas.get(assinaturaLinha);
        adicionarProblema({
          linha: numeroLinha,
          coluna: "Linha completa",
          valor: `Igual à linha ${linhaOriginal}`,
          mensagem: `Linha duplicada (repete a linha ${linhaOriginal}).`,
          sugestao: "Remover a linha duplicada da planilha",
          tipo: "duplicidade",
        });
      } else {
        linhasVistas.set(assinaturaLinha, numeroLinha);
      }
    }

    if (colunaChave && !estaVazio(linha[colunaChave])) {
      const chaveVal = normalizarTexto(linha[colunaChave]);
      if (chavesVistas.has(chaveVal)) {
        const linhaOriginal = chavesVistas.get(chaveVal);
        adicionarProblema({
          linha: numeroLinha,
          coluna: colunaChave,
          valor: linha[colunaChave],
          mensagem: `Valor duplicado em ${colunaChave} (já aparece na linha ${linhaOriginal}).`,
          sugestao: "Verificar se o registro é repetido ou corrigir o código",
          tipo: "duplicidade",
        });
      } else {
        chavesVistas.set(chaveVal, numeroLinha);
      }
    }

    cols.forEach((coluna) => {
      const valor = linha[coluna];

      if (estaVazio(valor)) {
        adicionarProblema({
          linha: numeroLinha,
          coluna,
          valor: "",
          mensagem: `Campo vazio na coluna "${coluna}".`,
          sugestao: "Preencher o campo antes de importar",
          tipo: "vazio",
        });
        return;
      }

      const texto = String(valor).trim();

      if (isColunaData(coluna)) {
        if (!validarData(valor)) {
          adicionarProblema({
            linha: numeroLinha,
            coluna,
            valor: texto,
            mensagem: `Data inválida ("${texto}") na coluna "${coluna}".`,
            sugestao: "Informar uma data válida no formato DD/MM/AAAA",
            tipo: "data",
          });
        }
        return;
      }

      if (isColunaNumerica(coluna)) {
        const semMoeda = texto.replace(/R\$|\s/gi, "");
        const formatoValido = /^-?\d{1,3}(\.\d{3})*(,\d+)?$|^-?\d+(\.\d+)?$/.test(semMoeda);
        if (!formatoValido) {
          adicionarProblema({
            linha: numeroLinha,
            coluna,
            valor: texto,
            mensagem: `Erro de digitação numérico em "${coluna}" ("${texto}").`,
            sugestao: "Usar apenas números e vírgula/ponto decimal (ex.: 1500,00)",
            tipo: "digitacao",
          });
        }
        return;
      }

      const sugestaoSimilar = sugerirCorrespondencia(texto, candidatosPorColuna[coluna] || []);
      if (sugestaoSimilar) {
        adicionarProblema({
          linha: numeroLinha,
          coluna,
          valor: texto,
          mensagem: `Possível erro de digitação em "${coluna}" ("${texto}").`,
          sugestao: `Verificar se quis escrever "${sugestaoSimilar}"`,
          tipo: "digitacao",
        });
      }
    });
  });

  return lista;
});

const contagemCategorias = computed(() => {
  const acc = { vazio: 0, data: 0, duplicidade: 0, digitacao: 0 };
  problemasConsolidados.value.forEach((p) => {
    if (acc[p.tipo] !== undefined) acc[p.tipo] += 1;
  });
  return acc;
});

const problemasFiltrados = computed(() => {
  if (tipoSelecionado.value === "todos") return problemasConsolidados.value;
  return problemasConsolidados.value.filter((p) => p.tipo === tipoSelecionado.value);
});

const linhasComProblemaSet = computed(() => {
  const set = new Set();
  problemasConsolidados.value.forEach((p) => {
    if (p.linha !== "-" && p.linha !== undefined && p.linha !== null) {
      set.add(p.linha);
    }
  });
  return set;
});

const linhasComProblemaCount = computed(() => linhasComProblemaSet.value.size);

const linhasValidas = computed(() => {
  const dados = uploadStore.dados || [];
  return dados.filter((linha, idx) => {
    const numeroLinha = linha._linha || idx + 2;
    return !linhasComProblemaSet.value.has(numeroLinha);
  });
});

function badgeTipo(tipo) {
  switch (tipo) {
    case "vazio":
      return "bg-amber-100 text-amber-800";
    case "data":
      return "bg-red-100 text-red-700";
    case "duplicidade":
      return "bg-purple-100 text-purple-700";
    default:
      return "bg-orange-100 text-orange-700";
  }
}

function labelTipo(tipo) {
  switch (tipo) {
    case "vazio":
      return "Campo vazio";
    case "data":
      return "Data inválida";
    case "duplicidade":
      return "Duplicidade";
    default:
      return "Erro de digitação";
  }
}

function selecionarArquivo(event) {
  const arquivo = event.target.files[0];
  resultado.value = null;
  erroEnvio.value = "";
  tipoSelecionado.value = "todos";

  if (arquivo) {
    uploadStore.lerArquivo(arquivo);
  }
}

async function confirmar() {
  if (!linhasValidas.value.length) return;

  confirmando.value = true;
  erroEnvio.value = "";
  resultado.value = null;

  try {
    const payload = linhasValidas.value;

    if (Array.isArray(uploadStore.dadosValidos)) {
      uploadStore.dadosValidos = payload;
    }

    const acaoImportar =
      uploadStore.confirmarImportacao ||
      uploadStore.importarDados ||
      uploadStore.enviarDados ||
      uploadStore.enviarPlanilha ||
      uploadStore.salvarImportacao;

    let dadosResposta = null;

    if (typeof acaoImportar === "function") {
      dadosResposta = await acaoImportar.call(uploadStore, payload);
      if (dadosResposta === false || dadosResposta?.erro) {
        erroEnvio.value =
          dadosResposta?.erro ||
          uploadStore.erro ||
          "Não foi possível concluir a importação.";
        return;
      }
    } else if (Array.isArray(dadosStore.registros)) {
      dadosStore.registros = payload;
    }

    resultado.value = dadosResposta || {
      enviadasAoEtl: payload.length,
    };

    if (typeof dadosStore.carregarDashboard === "function") {
      await dadosStore.carregarDashboard();
    }

    await router.push("/dashboard");
  } catch (err) {
    erroEnvio.value =
      err?.response?.data?.message ||
      err?.message ||
      "Erro ao enviar as linhas válidas para o servidor.";
  } finally {
    confirmando.value = false;
  }
}
</script>

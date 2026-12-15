import { defineStore } from "pinia";
import { computed, ref } from "vue";
import api, { mensagemDeErro } from "@/services/api";
import { normalizar } from "@/utils/formatacao";

export const COLUNAS = [
  "consultor",
  "codigo_cliente",
  "nome_cliente",
  "segmento",
  "nivel_cliente",
  "data_contratacao",
  "servicos_contratados",
  "faturamento_anual",
  "cidade",
  "uf",
];

const OPCIONAIS = new Set(["servicos_contratados"]);
const OBRIGATORIOS = COLUNAS.filter((c) => !OPCIONAIS.has(c));

const ESTADOS = new Set([
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
]);

/** Mesma regra do backend e do Python: A/B/C ou Bronze/Prata/Ouro. */
const NIVEIS = new Set(["a", "b", "c", "bronze", "prata", "ouro"]);

export const TIPOS = {
  vazio: "Campo vazio",
  data: "Data inválida",
  duplicidade: "Duplicidade",
  digitacao: "Erro de digitação",
  estrutura: "Estrutura",
};

const LIMITE_LINHAS = 20_000;
const LIMITE_MB = 10;

// ---------------------------------------------------------------- utilitários
const pad = (n) => String(n).padStart(2, "0");

function chaveColuna(valor) {
  return normalizar(valor).replace(/[^a-z0-9]/g, "");
}

const MAPA_COLUNAS = Object.fromEntries(COLUNAS.map((c) => [chaveColuna(c), c]));

function vazio(valor) {
  return valor === null || valor === undefined || String(valor).trim() === "";
}

/** Texto de data -> "AAAA-MM-DD" (ou null se não for uma data real entre 1990 e 2100). */
export function normalizarData(texto) {
  const t = String(texto ?? "").trim();
  let d, m, a;
  let r = t.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (r) [, d, m, a] = r.map(Number);
  else {
    r = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ].*)?$/);
    if (!r) return null;
    [, a, m, d] = r.map(Number);
  }
  if (a < 1990 || a > 2100) return null;
  const data = new Date(a, m - 1, d);
  if (data.getFullYear() !== a || data.getMonth() !== m - 1 || data.getDate() !== d) return null;
  return `${a}-${pad(m)}-${pad(d)}`;
}

/** "R$ 1.234,56", "1.850.000", "1234.56" -> Number (ou null se inválido). Mesma regra do backend. */
export function lerValor(texto) {
  let t = String(texto ?? "").replace(/R\$/gi, "").replace(/\s/g, "");
  if (!/^-?[0-9.,]+$/.test(t)) return null;
  const ponto = t.includes(".");
  const virgula = t.includes(",");
  if (ponto && virgula) {
    t = t.lastIndexOf(",") > t.lastIndexOf(".") ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
  } else if (virgula) {
    t = t.indexOf(",") !== t.lastIndexOf(",") ? t.replace(/,/g, "") : t.replace(",", ".");
  } else if (ponto && /^-?\d{1,3}(\.\d{3})+$/.test(t)) {
    t = t.replace(/\./g, "");
  }
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

function problema(linha, coluna, valor, mensagem, sugestao, tipo, nivel = "erro") {
  return { linha, coluna, valor: valor ?? "", mensagem, sugestao, tipo, nivel };
}

// ---------------------------------------------------------------- store
export const useUploadStore = defineStore("upload", () => {
  const arquivoNome = ref("");
  const linhas = ref([]); // linhas não vazias, com _linha = número na planilha
  const problemas = ref([]);
  const linhasEmBranco = ref(0);
  const carregando = ref(false);
  const erro = ref("");

  const enviando = ref(false);
  const erroEnvio = ref("");
  const resultado = ref(null);

  const linhasComErro = computed(
    () => new Set(problemas.value.filter((p) => p.nivel === "erro" && p.linha > 1).map((p) => p.linha))
  );
  const validas = computed(() => linhas.value.filter((l) => !linhasComErro.value.has(l._linha)));
  const totalErros = computed(() => problemas.value.filter((p) => p.nivel === "erro").length);
  const totalAvisos = computed(() => problemas.value.filter((p) => p.nivel === "aviso").length);
  const contagemPorTipo = computed(() => {
    const c = Object.fromEntries(Object.keys(TIPOS).map((t) => [t, 0]));
    problemas.value.forEach((p) => (c[p.tipo] = (c[p.tipo] ?? 0) + 1));
    return c;
  });
  const temDados = computed(() => linhas.value.length > 0);

  function limpar() {
    arquivoNome.value = "";
    linhas.value = [];
    problemas.value = [];
    linhasEmBranco.value = 0;
    erro.value = "";
    erroEnvio.value = "";
    resultado.value = null;
  }

  async function lerArquivo(file) {
    limpar();
    if (!file) return;

    const extensao = file.name.split(".").pop().toLowerCase();
    if (!["xlsx", "xls", "csv"].includes(extensao)) {
      erro.value = "Formato inválido. Selecione um arquivo .xlsx, .xls ou .csv.";
      return;
    }
    if (file.size > LIMITE_MB * 1024 * 1024) {
      erro.value = `Arquivo muito grande (máximo de ${LIMITE_MB} MB).`;
      return;
    }

    carregando.value = true;
    arquivoNome.value = file.name;
    try {
      const XLSX = await import("xlsx"); // carrega a biblioteca só quando precisa
      const workbook = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: false });
      const nomeAba = workbook.SheetNames[0];
      if (!nomeAba) {
        erro.value = "A planilha está vazia.";
        return;
      }
      const matriz = XLSX.utils.sheet_to_json(workbook.Sheets[nomeAba], {
        header: 1,
        defval: "",
        raw: true,
        blankrows: true,
      });
      if (matriz.length < 2) {
        erro.value = "A planilha não possui registros abaixo do cabeçalho.";
        return;
      }
      if (matriz.length - 1 > LIMITE_LINHAS) {
        erro.value = `A planilha tem mais de ${LIMITE_LINHAS.toLocaleString("pt-BR")} linhas. Divida o arquivo.`;
        return;
      }
      validar(matriz, XLSX);
      if (!linhas.value.length) erro.value = "Nenhuma linha com dados foi encontrada.";
    } catch (e) {
      console.error(e);
      erro.value = "Não foi possível ler a planilha. Confira se o arquivo não está corrompido.";
    } finally {
      carregando.value = false;
    }
  }

  /** Converte a célula para texto. Datas do Excel chegam como número de série. */
  function celulaParaTexto(coluna, valor, XLSX) {
    if (valor === null || valor === undefined) return "";
    if (typeof valor === "number") {
      if (coluna === "data_contratacao") {
        const d = XLSX.SSF.parse_date_code(valor);
        if (d?.y) return `${pad(d.d)}/${pad(d.m)}/${d.y}`;
      }
      if (coluna === "faturamento_anual") return valor.toFixed(2);
      return String(valor);
    }
    if (valor instanceof Date) return `${pad(valor.getDate())}/${pad(valor.getMonth() + 1)}/${valor.getFullYear()}`;
    return String(valor).trim().replace(/\s+/g, " ");
  }

  function validar(matriz, XLSX) {
    const lista = [];
    const mapa = {}; // índice da coluna na planilha -> nome padronizado
    const encontradas = new Set();

    // ---- cabeçalho
    (matriz[0] || []).forEach((cab, indice) => {
      const original = String(cab ?? "").trim();
      if (!original) return;
      const coluna = MAPA_COLUNAS[chaveColuna(original)];
      if (!coluna) {
        lista.push(problema(1, original, original, "Coluna não reconhecida (será ignorada).",
          "Confira o nome da coluna.", "estrutura", "aviso"));
      } else if (encontradas.has(coluna)) {
        lista.push(problema(1, original, original, "Coluna repetida (a segunda será ignorada).",
          "Mantenha apenas uma coluna com esse nome.", "estrutura", "aviso"));
      } else {
        mapa[indice] = coluna;
        encontradas.add(coluna);
      }
    });
    COLUNAS.filter((c) => !encontradas.has(c)).forEach((c) => {
      lista.push(problema(1, c, "", `Coluna "${c}" não encontrada.`, `Adicione a coluna "${c}".`,
        "estrutura", OPCIONAIS.has(c) ? "aviso" : "erro"));
    });

    // ---- linhas
    const registros = [];
    const codigos = new Map();
    const nomes = new Map();
    let emBranco = 0;

    matriz.slice(1).forEach((valores, i) => {
      const n = i + 2;
      const linha = Object.fromEntries(COLUNAS.map((c) => [c, ""]));
      valores.forEach((v, idx) => {
        if (mapa[idx]) linha[mapa[idx]] = celulaParaTexto(mapa[idx], v, XLSX);
      });
      if (COLUNAS.every((c) => vazio(linha[c]))) {
        emBranco++;
        return;
      }
      linha._linha = n;
      registros.push(linha);

      OBRIGATORIOS.forEach((c) => {
        if (vazio(linha[c])) {
          lista.push(problema(n, c, "", "Campo obrigatório vazio.", `Preencha o campo "${c}".`, "vazio"));
        }
      });

      if (!vazio(linha.data_contratacao) && !normalizarData(linha.data_contratacao)) {
        lista.push(problema(n, "data_contratacao", linha.data_contratacao, "Data inválida ou inexistente.",
          "Use DD/MM/AAAA (ex.: 15/03/2026).", "data"));
      }

      if (!vazio(linha.faturamento_anual)) {
        const valor = lerValor(linha.faturamento_anual);
        if (valor === null || valor < 0) {
          lista.push(problema(n, "faturamento_anual", linha.faturamento_anual, "Faturamento em formato inválido.",
            "Use apenas números, ex.: 1500,00.", "digitacao"));
        }
      }

      const uf = linha.uf.toUpperCase();
      if (uf && !ESTADOS.has(uf)) {
        lista.push(problema(n, "uf", linha.uf, "Sigla de estado inválida.", "Use a sigla oficial, ex.: SP.", "digitacao"));
      }

      if (!vazio(linha.nivel_cliente) && !NIVEIS.has(normalizar(linha.nivel_cliente))) {
        lista.push(problema(n, "nivel_cliente", linha.nivel_cliente, "Nível de cliente não reconhecido.",
          "Use A, B ou C (ou Bronze, Prata ou Ouro).", "digitacao"));
      }

      const codigo = normalizar(linha.codigo_cliente);
      if (codigo) {
        if (codigos.has(codigo)) {
          lista.push(problema(n, "codigo_cliente", linha.codigo_cliente,
            `Código duplicado (já aparece na linha ${codigos.get(codigo)}).`,
            "Remova a linha repetida ou corrija o código.", "duplicidade"));
        } else {
          codigos.set(codigo, n);
        }
      }

      const nome = normalizar(linha.nome_cliente).replace(/[^a-z0-9]/g, "");
      if (nome) {
        if (nomes.has(nome)) {
          lista.push(problema(n, "nome_cliente", linha.nome_cliente,
            `Nome igual ao da linha ${nomes.get(nome)} (possível cliente repetido).`,
            "Confira se é o mesmo cliente. A linha será importada.", "duplicidade", "aviso"));
        } else {
          nomes.set(nome, n);
        }
      }
    });

    linhas.value = registros;
    problemas.value = lista.sort((a, b) => a.linha - b.linha);
    linhasEmBranco.value = emBranco;
  }

  /** Linha no formato que o backend espera (tudo texto; data em AAAA-MM-DD). */
  function paraEnvio(linha) {
    const saida = {};
    COLUNAS.forEach((c) => (saida[c] = String(linha[c] ?? "").trim()));
    saida.data_contratacao = normalizarData(saida.data_contratacao) ?? saida.data_contratacao;
    saida.uf = saida.uf.toUpperCase();
    return saida;
  }

  async function confirmar() {
    if (!validas.value.length) return false;
    enviando.value = true;
    erroEnvio.value = "";
    resultado.value = null;
    try {
      const enviadas = validas.value;
      const { data } = await api.post("/api/planilha/confirmar", {
        arquivoNome: arquivoNome.value,
        linhas: enviadas.map(paraEnvio),
      });
      // o servidor numera pela posição no envio; convertemos para a linha original da planilha
      const recusas = (data.validacao?.problemas ?? []).map((p) => ({
        ...p,
        linha: enviadas[p.linha - 2]?._linha ?? p.linha,
      }));
      resultado.value = { ...data, recusas };
      return true;
    } catch (e) {
      erroEnvio.value = mensagemDeErro(e, "Erro ao enviar as linhas para o servidor.");
      return false;
    } finally {
      enviando.value = false;
    }
  }

  return {
    arquivoNome, linhas, problemas, linhasEmBranco, carregando, erro, enviando, erroEnvio, resultado,
    linhasComErro, validas, totalErros, totalAvisos, contagemPorTipo, temDados,
    limpar, lerArquivo, confirmar,
  };
});

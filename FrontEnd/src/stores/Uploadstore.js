
import { defineStore } from "pinia";
import * as XLSX from "xlsx";

const COLUNAS_ESPERADAS = [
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

const CAMPOS_OBRIGATORIOS = [
  "consultor",
  "codigo_cliente",
  "nome_cliente",
  "segmento",
  "nivel_cliente",
  "data_contratacao",
  "faturamento_anual",
  "cidade",
  "uf",
];

const ESTADOS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO",
  "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI",
  "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_");
}

function distancia(a, b) {
  const matriz = Array.from(
    { length: a.length + 1 },
    () => []
  );

  for (let i = 0; i <= a.length; i++) matriz[i][0] = i;
  for (let j = 0; j <= b.length; j++) matriz[0][j] = j;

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

function sugerirValor(valor, referencias) {
  const atual = normalizar(valor);

  let melhor = null;
  let menorDistancia = Infinity;

  for (const referencia of referencias) {
    const distanciaAtual = distancia(
      atual,
      normalizar(referencia)
    );

    if (distanciaAtual < menorDistancia) {
      menorDistancia = distanciaAtual;
      melhor = referencia;
    }
  }

  const limite = Math.max(1, Math.floor(atual.length * 0.2));

  return menorDistancia > 0 && menorDistancia <= limite
    ? melhor
    : null;
}

export const useUploadStore = defineStore("upload", {
  state: () => ({
    arquivo: null,
    dados: [],
    dadosValidos: [],
    problemas: [],
    erro: "",
    carregando: false,
  }),

  getters: {
    totalErros: (state) => state.problemas.length,

    totalRegistros: (state) => state.dados.length,

    linhasComErro: (state) =>
      new Set(state.problemas.map((p) => p.linha)).size,
  },

  actions: {
    async lerArquivo(file) {
      this.erro = "";
      this.dados = [];
      this.dadosValidos = [];
      this.problemas = [];
      this.arquivo = null;

      if (!file) {
        this.erro = "Nenhum arquivo selecionado.";
        return;
      }

      const extensao = file.name.split(".").pop().toLowerCase();

      if (!["xlsx", "xls"].includes(extensao)) {
        this.erro = "Formato inválido. Selecione um arquivo Excel.";
        return;
      }

      this.carregando = true;
      this.arquivo = file;

      try {
        const buffer = await file.arrayBuffer();

        const workbook = XLSX.read(buffer, {
          type: "array",
          cellDates: true,
        });

        const nomePlanilha = workbook.SheetNames[0];

        if (!nomePlanilha) {
          this.erro = "A planilha está vazia.";
          return;
        }

        const planilha = workbook.Sheets[nomePlanilha];

        const linhas = XLSX.utils.sheet_to_json(planilha, {
          defval: "",
          raw: false,
        });

        if (!linhas.length) {
          this.erro = "A planilha não possui registros.";
          return;
        }

        this.validarPlanilha(linhas);
      } catch (error) {
        console.error(error);
        this.erro = "Não foi possível ler a planilha.";
      } finally {
        this.carregando = false;
      }
    },

    validarPlanilha(linhas) {
      const cabecalhos = Object.keys(linhas[0] || {});

      const mapaColunas = {};

      cabecalhos.forEach((cabecalho) => {
        const nome = normalizar(cabecalho);

        const colunaCorreta = COLUNAS_ESPERADAS.find(
          (esperada) => esperada === nome
        );

        if (colunaCorreta) {
          mapaColunas[cabecalho] = colunaCorreta;
          return;
        }

        const sugestao = sugerirValor(
          nome,
          COLUNAS_ESPERADAS
        );

        if (sugestao) {
          this.problemas.push({
            linha: 1,
            coluna: cabecalho,
            valor: cabecalho,
            mensagem: "Nome de coluna incorreto.",
            sugestao: `Altere para: ${sugestao}`,
          });

          mapaColunas[cabecalho] = sugestao;
        }
      });

      const colunasEncontradas = Object.values(mapaColunas);

      COLUNAS_ESPERADAS.forEach((coluna) => {
        if (!colunasEncontradas.includes(coluna)) {
          this.problemas.push({
            linha: 1,
            coluna,
            valor: "",
            mensagem: "Coluna obrigatória não encontrada.",
            sugestao: `Adicione a coluna: ${coluna}`,
          });
        }
      });

      const registros = [];

      linhas.forEach((linhaOriginal, indice) => {
        const linha = {};

        Object.entries(linhaOriginal).forEach(([chave, valor]) => {
          const coluna = mapaColunas[chave];

          if (coluna) {
            linha[coluna] = valor;
          }
        });

        const valores = Object.values(linha);

        if (valores.every((valor) => String(valor).trim() === "")) {
          return;
        }

        const numeroLinha = indice + 2;
        const problemasAntes = this.problemas.length;

        CAMPOS_OBRIGATORIOS.forEach((campo) => {
          if (!String(linha[campo] ?? "").trim()) {
            this.problemas.push({
              linha: numeroLinha,
              coluna: campo,
              valor: "",
              mensagem: "Campo obrigatório vazio.",
              sugestao: `Preencha o campo ${campo}.`,
            });
          }
        });

        const data = linha.data_contratacao;

        if (data) {
          const dataValida =
            /^\d{2}\/\d{2}\/\d{4}$/.test(String(data)) ||
            /^\d{4}-\d{2}-\d{2}$/.test(String(data));

          if (!dataValida && isNaN(Date.parse(data))) {
            this.problemas.push({
              linha: numeroLinha,
              coluna: "data_contratacao",
              valor: data,
              mensagem: "Data inválida.",
              sugestao: "Informe uma data válida, como 15/03/2026.",
            });
          }
        }

        const faturamento = String(
          linha.faturamento_anual ?? ""
        ).trim();

        if (faturamento) {
          const numero = Number(
            faturamento
              .replace(/\./g, "")
              .replace(",", ".")
              .replace(/[R$\s]/g, "")
          );

          if (!Number.isFinite(numero) || numero < 0) {
            this.problemas.push({
              linha: numeroLinha,
              coluna: "faturamento_anual",
              valor: faturamento,
              mensagem: "Faturamento inválido.",
              sugestao: "Informe um valor numérico válido.",
            });
          }
        }

        const uf = String(linha.uf ?? "").trim().toUpperCase();

        if (uf && !ESTADOS.includes(uf)) {
          const sugestao = sugerirValor(uf, ESTADOS);

          this.problemas.push({
            linha: numeroLinha,
            coluna: "uf",
            valor: uf,
            mensagem: "Sigla de estado inválida.",
            sugestao: sugestao
              ? `Você quis dizer ${sugestao}?`
              : "Informe uma sigla de estado válida.",
          });
        }

        if (this.problemas.length === problemasAntes) {
          registros.push(linha);
        }
      });

      this.dados = linhas;
      this.dadosValidos = registros;
    },
  },
});

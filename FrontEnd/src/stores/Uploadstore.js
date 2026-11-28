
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

const VALORES_PADRAO = {
  nivel_cliente: {
    bronze: "Bronze",
    prata: "Prata",
    ouro: "Ouro",
  },
  segmento: {
    automotivo: "Automotivo",
    automotvo: "Automotivo",
    plastico: "Plásticos",
    plasticos: "Plásticos",
    industria: "IND.",
    ind: "IND.",
    farmaceutico: "Farmacêutico",
    moveis: "Móveis",
    quimico: "Químico",
    ceramica: "Cerâmica",
    alimenticio: "Alimentício",
  },
};

function normalizarCabecalho(valor) {
  return String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_");
}

function normalizarComparacao(valor) {
  return String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]/g, "");
}

function estaVazio(valor) {
  return (
    valor === null ||
    valor === undefined ||
    String(valor).trim() === ""
  );
}

function criarProblema(
  linha,
  coluna,
  valor,
  mensagem,
  sugestao,
  tipo
) {
  return {
    linha,
    coluna,
    valor: valor ?? "",
    mensagem,
    sugestao,
    tipo,
  };
}

function dataValida(valor) {
  if (valor instanceof Date) {
    const ano = valor.getFullYear();

    return (
      !Number.isNaN(valor.getTime()) &&
      ano >= 1990 &&
      ano <= 2100
    );
  }

  if (typeof valor === "number" && Number.isFinite(valor)) {
    const data = XLSX.SSF.parse_date_code(valor);

    return Boolean(
      data && data.y >= 1990 && data.y <= 2100
    );
  }

  const texto = String(valor ?? "").trim();

  let dia;
  let mes;
  let ano;

  let match = texto.match(
    /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/
  );

  if (match) {
    dia = Number(match[1]);
    mes = Number(match[2]);
    ano = Number(match[3]);
  } else {
    match = texto.match(
      /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/
    );

    if (!match) return false;

    ano = Number(match[1]);
    mes = Number(match[2]);
    dia = Number(match[3]);
  }

  if (
    ano < 1990 ||
    ano > 2100 ||
    mes < 1 ||
    mes > 12 ||
    dia < 1
  ) {
    return false;
  }

  const data = new Date(ano, mes - 1, dia);

  return (
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia
  );
}

function faturamentoValido(valor) {
  if (typeof valor === "number") {
    return Number.isFinite(valor) && valor >= 0;
  }

  const texto = String(valor ?? "")
    .replace(/R\$/gi, "")
    .replace(/\s/g, "")
    .trim();

  if (!texto) return true;

  const brasileiro =
    /^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/;

  const internacional =
    /^\d{1,3}(,\d{3})+(\.\d{1,2})?$|^\d+(\.\d{1,2})?$/;

  if (
    !brasileiro.test(texto) &&
    !internacional.test(texto)
  ) {
    return false;
  }

  const convertido = texto.includes(",")
    ? Number(texto.replace(/\./g, "").replace(",", "."))
    : Number(texto.replace(/,/g, ""));

  return Number.isFinite(convertido) && convertido >= 0;
}

function linhaEstaVazia(linha) {
  return Object.entries(linha)
    .filter(([chave]) => chave !== "_linha")
    .every(([, valor]) => estaVazio(valor));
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

      const extensao = file.name
        .split(".")
        .pop()
        .toLowerCase();

      if (!["xlsx", "xls"].includes(extensao)) {
        this.erro =
          "Formato inválido. Selecione um arquivo Excel.";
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

        const matriz = XLSX.utils.sheet_to_json(planilha, {
          header: 1,
          defval: "",
          raw: true,
          blankrows: true,
        });

        if (matriz.length < 2) {
          this.erro = "A planilha não possui registros.";
          return;
        }

        this.validarPlanilha(matriz);

      } catch (error) {
        console.error(error);
        this.erro = "Não foi possível ler a planilha.";

      } finally {
        this.carregando = false;
      }
    },

    validarPlanilha(matriz) {
      this.problemas = [];
      this.dados = [];
      this.dadosValidos = [];

      const cabecalhosOriginais = (matriz[0] || [])
        .map((item) => String(item ?? "").trim());

      const mapaColunas = {};
      const colunasEncontradas = new Set();

      cabecalhosOriginais.forEach((cabecalho, indice) => {
        if (!cabecalho) return;

        const nome = normalizarCabecalho(cabecalho);

        let colunaCorreta = COLUNAS_ESPERADAS.includes(nome)
          ? nome
          : null;

        if (!colunaCorreta) {
          const semSeparadores = nome.replace(/_/g, "");

          colunaCorreta = COLUNAS_ESPERADAS.find(
            (coluna) =>
              coluna.replace(/_/g, "") === semSeparadores
          ) || null;
        }

        if (!colunaCorreta) {
          this.problemas.push(
            criarProblema(
              1,
              cabecalho,
              cabecalho,
              "Nome de coluna não reconhecido.",
              "Confira os nomes das colunas da planilha.",
              "digitacao"
            )
          );
          return;
        }

        if (colunasEncontradas.has(colunaCorreta)) {
          this.problemas.push(
            criarProblema(
              1,
              cabecalho,
              cabecalho,
              "Cabeçalho duplicado.",
              "Mantenha apenas uma coluna com esse nome.",
              "duplicidade"
            )
          );
          return;
        }

        mapaColunas[indice] = colunaCorreta;
        colunasEncontradas.add(colunaCorreta);
      });

      COLUNAS_ESPERADAS.forEach((coluna) => {
        if (!colunasEncontradas.has(coluna)) {
          this.problemas.push(
            criarProblema(
              1,
              coluna,
              "",
              "Coluna obrigatória não encontrada.",
              `Adicione a coluna "${coluna}".`,
              "vazio"
            )
          );
        }
      });

      const registros = [];

      matriz.slice(1).forEach((valoresOriginais, indice) => {
        const numeroLinha = indice + 2;

        const linha = {};

        COLUNAS_ESPERADAS.forEach((coluna) => {
          linha[coluna] = "";
        });

        valoresOriginais.forEach((valor, indiceColuna) => {
          const coluna = mapaColunas[indiceColuna];

          if (coluna) {
            linha[coluna] = valor;
          }
        });

        linha._linha = numeroLinha;

        if (linhaEstaVazia(linha)) {
          this.problemas.push(
            criarProblema(
              numeroLinha,
              "Linha completa",
              "",
              "Linha totalmente em branco.",
              "Remova a linha vazia da planilha.",
              "vazio"
            )
          );

          this.dados.push(linha);
          return;
        }

        this.dados.push(linha);

        const problemasAntes = this.problemas.length;

        CAMPOS_OBRIGATORIOS.forEach((campo) => {
          if (estaVazio(linha[campo])) {
            this.problemas.push(
              criarProblema(
                numeroLinha,
                campo,
                "",
                "Campo obrigatório vazio.",
                `Preencha o campo "${campo}".`,
                "vazio"
              )
            );
          }
        });

        if (
          !estaVazio(linha.data_contratacao) &&
          !dataValida(linha.data_contratacao)
        ) {
          this.problemas.push(
            criarProblema(
              numeroLinha,
              "data_contratacao",
              linha.data_contratacao,
              "Data inválida ou inexistente.",
              "Informe uma data real no formato DD/MM/AAAA ou AAAA-MM-DD.",
              "data"
            )
          );
        }

        if (
          !estaVazio(linha.faturamento_anual) &&
          !faturamentoValido(linha.faturamento_anual)
        ) {
          this.problemas.push(
            criarProblema(
              numeroLinha,
              "faturamento_anual",
              linha.faturamento_anual,
              "Faturamento em formato inválido.",
              "Informe um valor numérico válido.",
              "digitacao"
            )
          );
        }

        const uf = String(linha.uf ?? "")
          .trim()
          .toUpperCase();

        if (uf && !ESTADOS.includes(uf)) {
          this.problemas.push(
            criarProblema(
              numeroLinha,
              "uf",
              linha.uf,
              "Sigla de estado inválida.",
              "Informe uma sigla oficial de estado brasileiro.",
              "digitacao"
            )
          );
        }

        ["nivel_cliente", "segmento"].forEach((campo) => {
          if (estaVazio(linha[campo])) return;

          const chave = normalizarComparacao(linha[campo]);

          const padrao = VALORES_PADRAO[campo]?.[chave];

          if (
            padrao &&
            String(linha[campo]).trim() !== padrao
          ) {
            this.problemas.push(
              criarProblema(
                numeroLinha,
                campo,
                linha[campo],
                "Valor fora da grafia padronizada.",
                `Verifique se o valor correto é "${padrao}".`,
                "digitacao"
              )
            );

          } else if (
            campo === "nivel_cliente" &&
            !["bronze", "prata", "ouro"].includes(chave)
          ) {
            this.problemas.push(
              criarProblema(
                numeroLinha,
                campo,
                linha[campo],
                "Nível de cliente não reconhecido.",
                "Use Bronze, Prata ou Ouro, ou confirme o domínio permitido.",
                "digitacao"
              )
            );
          }
        });

        Object.entries(linha).forEach(([campo, valor]) => {
          if (
            campo === "_linha" ||
            estaVazio(valor) ||
            typeof valor !== "string"
          ) {
            return;
          }

          if (valor !== valor.trim()) {
            this.problemas.push(
              criarProblema(
                numeroLinha,
                campo,
                valor,
                "O valor contém espaços extras no início ou no fim.",
                "Remova os espaços excedentes.",
                "digitacao"
              )
            );
          }
        });

        if (this.problemas.length === problemasAntes) {
          registros.push(linha);
        }
      });

      // Identificação de possíveis clientes duplicados.
      const primeiraOcorrenciaNome = new Map();

      this.dados.forEach((linha) => {
        if (linhaEstaVazia(linha)) return;

        const nome = normalizarComparacao(linha.nome_cliente);

        if (!nome) return;

        if (primeiraOcorrenciaNome.has(nome)) {
          const linhaOriginal = primeiraOcorrenciaNome.get(nome);

          this.problemas.push(
            criarProblema(
              linha._linha,
              "nome_cliente",
              linha.nome_cliente,
              `Possível cliente duplicado: nome semelhante ao da linha ${linhaOriginal}.`,
              "Compare código, cidade, data e demais dados antes de excluir ou unir os registros.",
              "duplicidade"
            )
          );

        } else {
          primeiraOcorrenciaNome.set(nome, linha._linha);
        }
      });

      const linhasComProblema = new Set(
        this.problemas.map((p) => p.linha)
      );

      this.dadosValidos = this.dados.filter(
        (linha) => !linhasComProblema.has(linha._linha)
      );
    },
  },
});

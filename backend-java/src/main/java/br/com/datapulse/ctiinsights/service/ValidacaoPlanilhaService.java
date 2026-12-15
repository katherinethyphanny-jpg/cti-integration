package br.com.datapulse.ctiinsights.service;

import br.com.datapulse.ctiinsights.dto.LinhaPlanilhaDTO;
import br.com.datapulse.ctiinsights.dto.ProblemaDTO;
import br.com.datapulse.ctiinsights.dto.ResultadoValidacaoDTO;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.format.ResolverStyle;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ValidacaoPlanilhaService {

    private static final Set<String> ESTADOS = Set.of(
            "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO",
            "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI",
            "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO");

    /** Níveis aceitos: A/B/C ou Bronze/Prata/Ouro (chave em minúsculo -> forma padronizada). */
    private static final Map<String, String> NIVEIS = Map.of(
            "a", "A", "b", "B", "c", "C",
            "bronze", "Bronze", "prata", "Prata", "ouro", "Ouro");

    private static final DateTimeFormatter DATA_BR =
            DateTimeFormatter.ofPattern("d/M/uuuu").withResolverStyle(ResolverStyle.STRICT);

    private final Validator validator;

    public ResultadoValidacaoDTO validar(List<LinhaPlanilhaDTO> entrada) {
        List<ProblemaDTO> problemas = new ArrayList<>();
        List<LinhaPlanilhaDTO> validos = new ArrayList<>();
        Set<Integer> linhasComProblema = new HashSet<>();
        Map<String, Integer> codigosVistos = new HashMap<>();
        int total = 0;

        for (int i = 0; i < entrada.size(); i++) {
            LinhaPlanilhaDTO original = entrada.get(i);
            if (original == null || linhaVazia(original)) continue; // o front também ignora linhas vazias

            total++;
            int numeroLinha = i + 2; // linha 1 da planilha é o cabeçalho
            LinhaPlanilhaDTO linha = padronizar(original);
            List<ProblemaDTO> daLinha = new ArrayList<>();

            // 1) campos obrigatórios (Bean Validation no DTO)
            for (ConstraintViolation<LinhaPlanilhaDTO> v : validator.validate(linha)) {
                String coluna = paraSnakeCase(v.getPropertyPath().toString());
                daLinha.add(new ProblemaDTO(numeroLinha, coluna, "", v.getMessage(),
                        "Preencha o campo " + coluna + "."));
            }

            // 2) regras de conteúdo (só nos campos preenchidos)
            validarNivel(linha, numeroLinha, daLinha);
            validarData(linha, numeroLinha, daLinha);
            validarFaturamento(linha, numeroLinha, daLinha);
            validarUf(linha, numeroLinha, daLinha);
            validarDuplicado(linha, numeroLinha, daLinha, codigosVistos);

            if (daLinha.isEmpty()) {
                validos.add(linha);
            } else {
                daLinha.sort(Comparator.comparing(ProblemaDTO::coluna));
                problemas.addAll(daLinha);
                linhasComProblema.add(numeroLinha);
            }
        }

        return new ResultadoValidacaoDTO(total, validos.size(), linhasComProblema.size(), problemas, validos);
    }

    // ---------- regras ----------

    private void validarNivel(LinhaPlanilhaDTO l, int n, List<ProblemaDTO> out) {
        String nivel = l.getNivelCliente();
        if (!preenchido(nivel)) return;
        String padrao = NIVEIS.get(nivel.toLowerCase(Locale.ROOT));
        if (padrao == null) {
            out.add(new ProblemaDTO(n, "nivel_cliente", nivel, "Nível inválido.",
                    "Use A, B ou C (ou Bronze, Prata ou Ouro)."));
        } else {
            l.setNivelCliente(padrao);
        }
    }

    private void validarData(LinhaPlanilhaDTO l, int n, List<ProblemaDTO> out) {
        String texto = l.getDataContratacao();
        if (!preenchido(texto)) return;

        LocalDate data = lerData(texto);
        if (data == null) {
            out.add(new ProblemaDTO(n, "data_contratacao", texto, "Data inválida.",
                    "Informe uma data válida, como 15/03/2026."));
        } else {
            l.setDataContratacao(data.toString()); // padroniza para AAAA-MM-DD
        }
    }

    private void validarFaturamento(LinhaPlanilhaDTO l, int n, List<ProblemaDTO> out) {
        String texto = l.getFaturamentoAnual();
        if (!preenchido(texto)) return;

        BigDecimal valor = lerValor(texto);
        if (valor == null || valor.signum() < 0) {
            out.add(new ProblemaDTO(n, "faturamento_anual", texto, "Faturamento inválido.",
                    "Informe um valor numérico válido."));
        } else {
            l.setFaturamentoAnual(valor.setScale(2, RoundingMode.HALF_UP).toPlainString());
        }
    }

    private void validarUf(LinhaPlanilhaDTO l, int n, List<ProblemaDTO> out) {
        String uf = l.getUf();
        if (preenchido(uf) && !ESTADOS.contains(uf)) {
            String sugestao = sugerirEstado(uf);
            out.add(new ProblemaDTO(n, "uf", uf, "Sigla de estado inválida.",
                    sugestao != null ? "Você quis dizer " + sugestao + "?"
                                     : "Informe uma sigla de estado válida."));
        }
    }

    private void validarDuplicado(LinhaPlanilhaDTO l, int n, List<ProblemaDTO> out, Map<String, Integer> vistos) {
        String codigo = l.getCodigoCliente();
        if (!preenchido(codigo)) return;
        Integer primeira = vistos.putIfAbsent(codigo.toUpperCase(Locale.ROOT), n);
        if (primeira != null) {
            out.add(new ProblemaDTO(n, "codigo_cliente", codigo,
                    "Código de cliente duplicado (já aparece na linha " + primeira + ").",
                    "Remova a linha repetida ou corrija o código."));
        }
    }

    // ---------- utilitários ----------

    /** Remove espaços e padroniza a UF em maiúsculo. */
    private LinhaPlanilhaDTO padronizar(LinhaPlanilhaDTO o) {
        LinhaPlanilhaDTO l = new LinhaPlanilhaDTO();
        l.setConsultor(limpar(o.getConsultor()));
        l.setCodigoCliente(limpar(o.getCodigoCliente()));
        l.setNomeCliente(limpar(o.getNomeCliente()));
        l.setSegmento(limpar(o.getSegmento()));
        l.setNivelCliente(limpar(o.getNivelCliente()));
        l.setDataContratacao(limpar(o.getDataContratacao()));
        l.setServicosContratados(limpar(o.getServicosContratados()));
        l.setFaturamentoAnual(limpar(o.getFaturamentoAnual()));
        l.setCidade(limpar(o.getCidade()));
        l.setUf(limpar(o.getUf()).toUpperCase(Locale.ROOT));
        return l;
    }

    private boolean linhaVazia(LinhaPlanilhaDTO l) {
        return !(preenchido(l.getConsultor()) || preenchido(l.getCodigoCliente())
                || preenchido(l.getNomeCliente()) || preenchido(l.getSegmento())
                || preenchido(l.getNivelCliente()) || preenchido(l.getDataContratacao())
                || preenchido(l.getServicosContratados()) || preenchido(l.getFaturamentoAnual())
                || preenchido(l.getCidade()) || preenchido(l.getUf()));
    }

    private boolean preenchido(String s) {
        return s != null && !s.isBlank();
    }

    private String limpar(String s) {
        return s == null ? "" : s.trim().replaceAll("\\s+", " ");
    }

    private String paraSnakeCase(String propriedade) {
        return propriedade.replaceAll("([A-Z])", "_$1").toLowerCase(Locale.ROOT);
    }

    /** Aceita DD/MM/AAAA e AAAA-MM-DD; datas inexistentes (30/02) são recusadas. */
    static LocalDate lerData(String texto) {
        String t = texto.trim();
        try {
            return LocalDate.parse(t, DATA_BR);
        } catch (DateTimeParseException ignorada) {
            // tenta o formato ISO (aceita também "2026-03-15T00:00:00")
        }
        try {
            return LocalDate.parse(t.length() > 10 && t.charAt(10) == 'T' ? t.substring(0, 10) : t);
        } catch (DateTimeParseException e) {
            return null;
        }
    }

    /** Aceita "R$ 1.234,56", "1234,56", "1234.56", "1.850.000" e "1,850,000.50". */
    static BigDecimal lerValor(String texto) {
        String t = texto.replaceAll("(?i)R\\$", "").replaceAll("\\s", "");
        if (!t.matches("-?[0-9.,]+")) return null;

        boolean temPonto = t.contains(".");
        boolean temVirgula = t.contains(",");
        if (temPonto && temVirgula) {
            // o último separador é o decimal
            t = t.lastIndexOf(',') > t.lastIndexOf('.')
                    ? t.replace(".", "").replace(",", ".")
                    : t.replace(",", "");
        } else if (temVirgula) {
            t = t.indexOf(',') != t.lastIndexOf(',') ? t.replace(",", "") : t.replace(",", ".");
        } else if (temPonto && t.matches("-?\\d{1,3}(\\.\\d{3})+")) {
            t = t.replace(".", ""); // 1.850.000 = separador de milhar
        }
        try {
            return new BigDecimal(t);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private String sugerirEstado(String uf) {
        String melhor = null;
        int menor = Integer.MAX_VALUE;
        for (String estado : new TreeSet<>(ESTADOS)) {
            int d = distancia(uf, estado);
            if (d < menor) {
                menor = d;
                melhor = estado;
            }
        }
        int limite = Math.max(1, (int) Math.floor(uf.length() * 0.2));
        return menor > 0 && menor <= limite ? melhor : null;
    }

    private int distancia(String a, String b) {
        int[][] m = new int[a.length() + 1][b.length() + 1];
        for (int i = 0; i <= a.length(); i++) m[i][0] = i;
        for (int j = 0; j <= b.length(); j++) m[0][j] = j;
        for (int i = 1; i <= a.length(); i++) {
            for (int j = 1; j <= b.length(); j++) {
                int custo = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
                m[i][j] = Math.min(Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1), m[i - 1][j - 1] + custo);
            }
        }
        return m[a.length()][b.length()];
    }
}

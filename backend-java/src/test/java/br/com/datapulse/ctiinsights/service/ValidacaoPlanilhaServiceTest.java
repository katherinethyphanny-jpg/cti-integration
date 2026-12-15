package br.com.datapulse.ctiinsights.service;

import br.com.datapulse.ctiinsights.dto.LinhaPlanilhaDTO;
import br.com.datapulse.ctiinsights.dto.ResultadoValidacaoDTO;
import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class ValidacaoPlanilhaServiceTest {

    private final ValidacaoPlanilhaService service =
            new ValidacaoPlanilhaService(Validation.buildDefaultValidatorFactory().getValidator());

    private LinhaPlanilhaDTO linha(String codigo, String nivel, String data, String faturamento, String uf) {
        return new LinhaPlanilhaDTO("Ana Souza", codigo, "Metalúrgica", "IND.", nivel, data,
                "Firewall", faturamento, "Campinas", uf);
    }

    @Test
    void aceitaLinhaValidaEPadroniza() {
        ResultadoValidacaoDTO r = service.validar(List.of(linha("CTI1", "ouro", "15/03/2026", "R$ 1.850.000,50", "sp")));
        assertEquals(1, r.totalValidos());
        LinhaPlanilhaDTO l = r.dadosValidos().get(0);
        assertEquals("Ouro", l.getNivelCliente());
        assertEquals("2026-03-15", l.getDataContratacao());
        assertEquals("1850000.50", l.getFaturamentoAnual());
        assertEquals("SP", l.getUf());
    }

    @Test
    void recusaNivelDataUfECodigoDuplicado() {
        ResultadoValidacaoDTO r = service.validar(List.of(
                linha("CTI1", "A", "2026-01-10", "1000", "SP"),
                linha("cti1", "Z", "30/02/2026", "abc", "XX")));
        assertEquals(1, r.totalValidos());
        assertEquals(1, r.linhasComProblema());
        List<String> colunas = r.problemas().stream().map(p -> p.coluna()).toList();
        assertTrue(colunas.containsAll(List.of("codigo_cliente", "nivel_cliente", "data_contratacao",
                "faturamento_anual", "uf")));
        assertTrue(r.problemas().stream().allMatch(p -> p.linha() == 3));
    }

    @Test
    void ignoraLinhasVaziasEApontaObrigatorios() {
        LinhaPlanilhaDTO vazia = new LinhaPlanilhaDTO();
        LinhaPlanilhaDTO semNome = linha("CTI2", "B", "2026-01-10", "10", "RJ");
        semNome.setNomeCliente(" ");
        ResultadoValidacaoDTO r = service.validar(List.of(vazia, semNome));
        assertEquals(1, r.totalRegistros());
        assertEquals("nome_cliente", r.problemas().get(0).coluna());
    }

    @Test
    void lerValorEntendeFormatosComuns() {
        assertEquals(new BigDecimal("1850000"), ValidacaoPlanilhaService.lerValor("1.850.000"));
        assertEquals(new BigDecimal("1850000.50"), ValidacaoPlanilhaService.lerValor("1,850,000.50"));
        assertEquals(new BigDecimal("1234.56"), ValidacaoPlanilhaService.lerValor("R$ 1.234,56"));
        assertEquals(new BigDecimal("1234.56"), ValidacaoPlanilhaService.lerValor("1234.56"));
        assertNull(ValidacaoPlanilhaService.lerValor("mil reais"));
    }

    @Test
    void lerDataAceitaBrasileiroEIso() {
        assertEquals(LocalDate.of(2026, 3, 5), ValidacaoPlanilhaService.lerData("5/3/2026"));
        assertEquals(LocalDate.of(2026, 3, 5), ValidacaoPlanilhaService.lerData("2026-03-05T00:00:00"));
        assertNull(ValidacaoPlanilhaService.lerData("31/04/2026"));
    }
}

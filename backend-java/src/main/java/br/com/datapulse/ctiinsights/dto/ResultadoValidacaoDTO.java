package br.com.datapulse.ctiinsights.dto;

import java.util.List;

public record ResultadoValidacaoDTO(
        int totalRegistros,
        int totalValidos,
        int linhasComProblema,
        List<ProblemaDTO> problemas,
        List<LinhaPlanilhaDTO> dadosValidos
) {}

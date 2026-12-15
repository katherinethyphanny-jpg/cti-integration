package br.com.datapulse.ctiinsights.dto;

import java.util.List;

/** Corpo do POST /api/planilha/confirmar: nome do arquivo + linhas da planilha. */
public record ImportacaoRequest(
        String arquivoNome,
        List<LinhaPlanilhaDTO> linhas
) {}

package br.com.datapulse.ctiinsights.dto;

public record ResultadoImportacaoDTO(
        int enviadasAoEtl,
        ResultadoValidacaoDTO validacao
) {}

package br.com.datapulse.ctiinsights.dto;

public record ResultadoImportacaoDTO(
        int enviadasAoEtl,
        Long loteId,
        Integer gravadas,
        Integer recusadasNoEtl,
        ResultadoValidacaoDTO validacao
) {}

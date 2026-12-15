package br.com.datapulse.ctiinsights.dto;

/** Resposta do serviço Python após gravar o lote. */
public record EtlRespostaDTO(
        boolean ok,
        Long loteId,
        Integer clientes,
        Integer rejeitadas
) {}

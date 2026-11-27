package br.com.datapulse.ctiinsights.dto;

/** Mesmo formato dos "problemas" mostrados na tela Upload do frontend. */
public record ProblemaDTO(
        int linha,
        String coluna,
        String valor,
        String mensagem,
        String sugestao
) {}

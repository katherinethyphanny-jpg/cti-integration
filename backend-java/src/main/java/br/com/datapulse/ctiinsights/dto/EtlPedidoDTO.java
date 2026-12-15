package br.com.datapulse.ctiinsights.dto;

import java.util.List;

/** Formato exato que o serviço Python espera em POST /etl (classe Pedido do api.py). */
public record EtlPedidoDTO(
        String arquivoNome,
        int recebidas,
        int invalidas,
        int comAviso,
        List<LinhaPlanilhaDTO> linhas
) {}

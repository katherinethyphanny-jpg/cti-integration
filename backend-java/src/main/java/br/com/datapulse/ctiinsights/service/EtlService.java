package br.com.datapulse.ctiinsights.service;

import br.com.datapulse.ctiinsights.dto.EtlPedidoDTO;
import br.com.datapulse.ctiinsights.dto.EtlRespostaDTO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

/** Envia as linhas válidas ao serviço Python (POST /etl), que limpa, calcula e grava no banco. */
@Slf4j
@Service
public class EtlService {

    private final RestClient restClient;
    private final String etlUrl;
    private final String etlKey;

    public EtlService(RestClient restClient,
                      @Value("${etl.url}") String etlUrl,
                      @Value("${etl.key:}") String etlKey) {
        this.restClient = restClient;
        this.etlUrl = etlUrl;
        this.etlKey = etlKey == null ? "" : etlKey.trim();
    }

    public EtlRespostaDTO enviar(EtlPedidoDTO pedido) {
        try {
            EtlRespostaDTO resposta = restClient.post()
                    .uri(etlUrl)
                    .contentType(MediaType.APPLICATION_JSON)
                    .headers(h -> { if (!etlKey.isEmpty()) h.set("X-ETL-Key", etlKey); })
                    .body(pedido)
                    .retrieve()
                    .body(EtlRespostaDTO.class);
            return resposta != null ? resposta : new EtlRespostaDTO(true, null, null, null);
        } catch (RestClientResponseException e) {
            log.error("ETL respondeu {}: {}", e.getStatusCode(), e.getResponseBodyAsString());
            String motivo = e.getStatusCode().value() == 401
                    ? "A chave do ETL não confere (verifique ETL_KEY e ETL_API_KEY)."
                    : "O serviço de ETL recusou os dados (HTTP " + e.getStatusCode().value() + ").";
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, motivo);
        } catch (RestClientException e) {
            log.error("Falha ao chamar o ETL em {}", etlUrl, e);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Não foi possível falar com o serviço de ETL (Python). Tente novamente em 1 minuto.");
        }
    }
}

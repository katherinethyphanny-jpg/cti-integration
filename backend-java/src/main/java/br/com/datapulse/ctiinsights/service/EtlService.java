package br.com.datapulse.ctiinsights.service;

import br.com.datapulse.ctiinsights.dto.LinhaPlanilhaDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/** Envia as linhas válidas ao serviço Python (POST /etl). */
@Service
public class EtlService {

    private final RestClient restClient;
    private final String etlUrl;

    public EtlService(RestClient restClient, @Value("${etl.url}") String etlUrl) {
        this.restClient = restClient;
        this.etlUrl = etlUrl;
    }

    public void enviar(List<LinhaPlanilhaDTO> linhasValidas) {
        try {
            restClient.post()
                    .uri(etlUrl)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(linhasValidas)
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Falha ao enviar os dados para o serviço de ETL (Python)");
        }
    }
}

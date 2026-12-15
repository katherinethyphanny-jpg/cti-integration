package br.com.datapulse.ctiinsights.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.time.Duration;

@Configuration
public class RestClientConfig {

    /** Timeout generoso: no plano gratuito do Render o serviço Python pode estar "dormindo". */
    @Bean
    RestClient restClient(@Value("${etl.timeout-segundos:180}") long timeoutSegundos) {
        SimpleClientHttpRequestFactory fabrica = new SimpleClientHttpRequestFactory();
        fabrica.setConnectTimeout(Duration.ofSeconds(60));
        fabrica.setReadTimeout(Duration.ofSeconds(timeoutSegundos));
        return RestClient.builder().requestFactory(fabrica).build();
    }
}

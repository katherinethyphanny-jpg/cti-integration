package br.com.datapulse.ctiinsights;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class CtiInsightsApplication {

    public static void main(String[] args) {
        // Carrega o arquivo .env da raiz do projeto (dentro de backend-java)
        Dotenv dotenv = Dotenv.configure().ignoreIfMissing().load();
        dotenv.entries().forEach(entry -> System.setProperty(entry.getKey(), entry.getValue()));

        SpringApplication.run(CtiInsightsApplication.class, args);
    }
}
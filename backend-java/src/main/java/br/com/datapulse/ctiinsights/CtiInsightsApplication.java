package br.com.datapulse.ctiinsights;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

@SpringBootApplication
public class CtiInsightsApplication {

    public static void main(String[] args) {
        // Carrega o arquivo .env (só existe no seu computador; no Render use as variáveis de ambiente).
        Dotenv dotenv = Dotenv.configure().ignoreIfMissing().load();
        dotenv.entries().forEach(e -> {
            if (System.getenv(e.getKey()) == null) System.setProperty(e.getKey(), e.getValue());
        });

        converterDatabaseUrl();
        SpringApplication.run(CtiInsightsApplication.class, args);
    }

    /**
     * O Render e o Neon fornecem DATABASE_URL no formato postgresql://usuario:senha@host:porta/banco.
     * O Spring precisa do formato JDBC, então convertemos quando DB_URL não foi informado.
     */
    static void converterDatabaseUrl() {
        if (valor("DB_URL") != null) return;
        String databaseUrl = valor("DATABASE_URL");
        if (databaseUrl == null || !databaseUrl.matches("^postgres(ql)?://.*")) return;

        URI uri = URI.create(databaseUrl.replaceFirst("^postgres(ql)?://", "http://"));
        String porta = uri.getPort() > 0 ? ":" + uri.getPort() : "";
        String query = uri.getRawQuery() != null ? "?" + uri.getRawQuery() : "";
        System.setProperty("DB_URL", "jdbc:postgresql://" + uri.getHost() + porta + uri.getRawPath() + query);

        String userInfo = uri.getRawUserInfo();
        if (userInfo != null) {
            String[] partes = userInfo.split(":", 2);
            if (valor("DB_USER") == null) System.setProperty("DB_USER", decodificar(partes[0]));
            if (partes.length > 1 && valor("DB_PASSWORD") == null) {
                System.setProperty("DB_PASSWORD", decodificar(partes[1]));
            }
        }
    }

    private static String valor(String chave) {
        String v = System.getenv(chave);
        if (v == null || v.isBlank()) v = System.getProperty(chave);
        return v == null || v.isBlank() ? null : v;
    }

    private static String decodificar(String s) {
        return URLDecoder.decode(s, StandardCharsets.UTF_8);
    }
}

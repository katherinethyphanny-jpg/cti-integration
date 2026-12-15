package br.com.datapulse.ctiinsights;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class DatabaseUrlTest {

    @AfterEach
    void limpar() {
        System.clearProperty("DATABASE_URL");
        System.clearProperty("DB_URL");
        System.clearProperty("DB_USER");
        System.clearProperty("DB_PASSWORD");
    }

    @Test
    void converteDatabaseUrlDoRenderParaJdbc() {
        if (System.getenv("DB_URL") != null || System.getenv("DATABASE_URL") != null) return;
        System.setProperty("DATABASE_URL", "postgresql://cti:s%40nha@db.exemplo.com:5432/ctiinsights?sslmode=require");
        CtiInsightsApplication.converterDatabaseUrl();
        assertEquals("jdbc:postgresql://db.exemplo.com:5432/ctiinsights?sslmode=require", System.getProperty("DB_URL"));
        assertEquals("cti", System.getProperty("DB_USER"));
        assertEquals("s@nha", System.getProperty("DB_PASSWORD"));
    }
}

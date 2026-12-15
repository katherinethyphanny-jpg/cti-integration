package br.com.datapulse.ctiinsights.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.json.JsonParserFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.time.ZoneOffset;
import java.util.*;

/**
 * Lê as tabelas gravadas pelo serviço Python (upload_lote, cliente, contrato, estatistica_lote...).
 * O Python é o dono dessas tabelas; aqui só fazemos leitura.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DashboardService {

    private final JdbcTemplate jdbc;

    /** Dados do último lote processado: estatísticas calculadas no Python + clientes para filtrar na tela. */
    public Map<String, Object> dashboard() {
        Map<String, Object> saida = new LinkedHashMap<>();
        saida.put("lote", null);
        saida.put("estatisticas", null);
        saida.put("registros", List.of());

        try {
            List<Map<String, Object>> ultimo = jdbc.queryForList("""
                    SELECT l.id, l.arquivo_nome, l.enviado_em, l.status, l.total_linhas,
                           l.linhas_validas, l.linhas_invalidas, l.mensagem, e.resultado::text AS resultado
                      FROM upload_lote l
                      JOIN estatistica_lote e ON e.lote_id = l.id
                     WHERE l.status = 'PROCESSADO'
                     ORDER BY l.id DESC
                     LIMIT 1
                    """);
            if (ultimo.isEmpty()) return saida;

            Map<String, Object> linha = ultimo.get(0);
            Long loteId = ((Number) linha.get("id")).longValue();
            String json = (String) linha.remove("resultado");

            saida.put("lote", lote(linha));
            saida.put("estatisticas", json == null ? null : JsonParserFactory.getJsonParser().parseMap(json));
            saida.put("registros", registros(loteId));
        } catch (DataAccessException e) {
            // Tabelas ainda não existem (o serviço Python nunca rodou) ou banco indisponível.
            log.warn("Dashboard sem dados: {}", e.getMostSpecificCause().getMessage());
        }
        return saida;
    }

    /** Histórico das últimas importações. */
    public List<Map<String, Object>> lotes() {
        try {
            return jdbc.queryForList("""
                    SELECT id, arquivo_nome, enviado_em, status, total_linhas,
                           linhas_validas, linhas_invalidas, mensagem
                      FROM upload_lote
                     ORDER BY id DESC
                     LIMIT 20
                    """).stream().map(this::lote).toList();
        } catch (DataAccessException e) {
            log.warn("Histórico de lotes indisponível: {}", e.getMostSpecificCause().getMessage());
            return List.of();
        }
    }

    private List<Map<String, Object>> registros(Long loteId) {
        return jdbc.query("""
                SELECT c.codigo_cti, c.nome, co.nome AS consultor, s.nome AS segmento, c.nivel,
                       c.faturamento_anual, c.cidade, c.uf,
                       COALESCE(c.data_contratacao, MIN(ct.data_contratacao)) AS data_contratacao,
                       STRING_AGG(DISTINCT sv.nome, '; ') AS servicos
                  FROM cliente c
                  LEFT JOIN consultor co ON co.id = c.consultor_id
                  LEFT JOIN segmento  s  ON s.id  = c.segmento_id
                  LEFT JOIN contrato  ct ON ct.cliente_id = c.id
                  LEFT JOIN servico   sv ON sv.id = ct.servico_id
                 WHERE c.lote_id = ?
                 GROUP BY c.id, co.nome, s.nome
                 ORDER BY c.faturamento_anual DESC NULLS LAST, c.id
                """, (rs, i) -> {
            Map<String, Object> r = new LinkedHashMap<>();
            r.put("codigo_cliente", rs.getString("codigo_cti"));
            r.put("nome_cliente", rs.getString("nome"));
            r.put("consultor", rs.getString("consultor"));
            r.put("segmento", rs.getString("segmento"));
            r.put("nivel_cliente", rs.getString("nivel"));
            r.put("faturamento_anual", rs.getBigDecimal("faturamento_anual"));
            r.put("servicos_contratados", rs.getString("servicos"));
            r.put("data_contratacao", rs.getDate("data_contratacao") == null ? null
                    : rs.getDate("data_contratacao").toLocalDate().toString());
            r.put("cidade", rs.getString("cidade"));
            r.put("uf", rs.getString("uf"));
            return r;
        }, loteId);
    }

    private Map<String, Object> lote(Map<String, Object> l) {
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("id", l.get("id"));
        r.put("arquivoNome", l.get("arquivo_nome"));
        Object enviado = l.get("enviado_em");
        r.put("enviadoEm", enviado instanceof Timestamp t
                ? t.toLocalDateTime().atOffset(ZoneOffset.UTC).toString() // o Python grava em UTC
                : enviado);
        r.put("status", l.get("status"));
        r.put("totalLinhas", l.get("total_linhas"));
        r.put("linhasValidas", l.get("linhas_validas"));
        r.put("linhasInvalidas", l.get("linhas_invalidas"));
        r.put("mensagem", l.get("mensagem"));
        return r;
    }
}

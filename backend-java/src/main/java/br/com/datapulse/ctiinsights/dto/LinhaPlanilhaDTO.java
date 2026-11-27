package br.com.datapulse.ctiinsights.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Uma linha da planilha, com os mesmos nomes de coluna usados no frontend (snake_case).
 * Tudo chega como texto, porque o front lê a planilha como string (ex.: "R$ 1.234,56", "15/03/2026").
 */
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class LinhaPlanilhaDTO {

    @JsonProperty("consultor")
    @NotBlank(message = "Campo obrigatório vazio.")
    private String consultor;

    @JsonProperty("codigo_cliente")
    @NotBlank(message = "Campo obrigatório vazio.")
    private String codigoCliente;

    @JsonProperty("nome_cliente")
    @NotBlank(message = "Campo obrigatório vazio.")
    private String nomeCliente;

    @JsonProperty("segmento")
    @NotBlank(message = "Campo obrigatório vazio.")
    private String segmento;

    @JsonProperty("nivel_cliente")
    @NotBlank(message = "Campo obrigatório vazio.")
    private String nivelCliente;

    @JsonProperty("data_contratacao")
    @NotBlank(message = "Campo obrigatório vazio.")
    private String dataContratacao;

    /** Opcional (não consta nos campos obrigatórios do front). */
    @JsonProperty("servicos_contratados")
    private String servicosContratados;

    @JsonProperty("faturamento_anual")
    @NotBlank(message = "Campo obrigatório vazio.")
    private String faturamentoAnual;

    @JsonProperty("cidade")
    @NotBlank(message = "Campo obrigatório vazio.")
    private String cidade;

    @JsonProperty("uf")
    @NotBlank(message = "Campo obrigatório vazio.")
    private String uf;
}

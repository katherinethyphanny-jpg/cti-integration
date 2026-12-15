package br.com.datapulse.ctiinsights.controller;

import br.com.datapulse.ctiinsights.dto.*;
import br.com.datapulse.ctiinsights.service.EtlService;
import br.com.datapulse.ctiinsights.service.ValidacaoPlanilhaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/planilha")
@RequiredArgsConstructor
public class PlanilhaController {

    private static final int MAX_LINHAS = 20_000;

    private final ValidacaoPlanilhaService validacaoService;
    private final EtlService etlService;

    /** Etapa "revisar dados": só valida, não envia nada. */
    @PostMapping("/validar")
    public ResultadoValidacaoDTO validar(@RequestBody List<LinhaPlanilhaDTO> linhas) {
        exigirLinhas(linhas);
        return validacaoService.validar(linhas);
    }

    /** Etapa "confirmar": valida de novo e envia só as linhas válidas ao Python. */
    @PostMapping("/confirmar")
    public ResultadoImportacaoDTO confirmar(@RequestBody ImportacaoRequest req) {
        exigirLinhas(req.linhas());
        ResultadoValidacaoDTO resultado = validacaoService.validar(req.linhas());

        if (resultado.dadosValidos().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT,
                    "Nenhuma linha válida para importar. Corrija a planilha e tente novamente.");
        }

        String arquivo = req.arquivoNome() == null || req.arquivoNome().isBlank() ? "planilha" : req.arquivoNome();
        EtlRespostaDTO etl = etlService.enviar(new EtlPedidoDTO(
                arquivo,
                resultado.totalRegistros(),
                resultado.linhasComProblema(),
                0,
                resultado.dadosValidos()));

        return new ResultadoImportacaoDTO(resultado.dadosValidos().size(),
                etl.loteId(), etl.clientes(), etl.rejeitadas(), resultado);
    }

    private void exigirLinhas(List<LinhaPlanilhaDTO> linhas) {
        if (linhas == null || linhas.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A planilha não contém linhas");
        }
        if (linhas.size() > MAX_LINHAS) {
            throw new ResponseStatusException(HttpStatus.CONTENT_TOO_LARGE,
                    "A planilha tem mais de " + MAX_LINHAS + " linhas. Divida o arquivo.");
        }
    }
}

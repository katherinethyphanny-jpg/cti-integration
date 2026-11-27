package br.com.datapulse.ctiinsights.controller;

import br.com.datapulse.ctiinsights.dto.LinhaPlanilhaDTO;
import br.com.datapulse.ctiinsights.dto.ResultadoImportacaoDTO;
import br.com.datapulse.ctiinsights.dto.ResultadoValidacaoDTO;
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
    public ResultadoImportacaoDTO confirmar(@RequestBody List<LinhaPlanilhaDTO> linhas) {
        exigirLinhas(linhas);
        ResultadoValidacaoDTO resultado = validacaoService.validar(linhas);

        int enviadas = 0;
        if (!resultado.dadosValidos().isEmpty()) {
            etlService.enviar(resultado.dadosValidos());
            enviadas = resultado.dadosValidos().size();
        }
        return new ResultadoImportacaoDTO(enviadas, resultado);
    }

    private void exigirLinhas(List<LinhaPlanilhaDTO> linhas) {
        if (linhas == null || linhas.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A planilha não contém linhas");
        }
    }
}

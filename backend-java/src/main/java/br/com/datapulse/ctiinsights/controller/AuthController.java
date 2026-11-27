package br.com.datapulse.ctiinsights.controller;

import br.com.datapulse.ctiinsights.dto.CadastroRequest;
import br.com.datapulse.ctiinsights.dto.LoginRequest;
import br.com.datapulse.ctiinsights.dto.LoginResponse;
import br.com.datapulse.ctiinsights.dto.UsuarioResponse;
import br.com.datapulse.ctiinsights.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/cadastro")
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioResponse cadastrar(@Valid @RequestBody CadastroRequest req) {
        return authService.cadastrar(req);
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest req) {
        return authService.login(req);
    }
}

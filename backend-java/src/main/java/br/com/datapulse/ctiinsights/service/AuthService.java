package br.com.datapulse.ctiinsights.service;

import br.com.datapulse.ctiinsights.dto.CadastroRequest;
import br.com.datapulse.ctiinsights.dto.LoginRequest;
import br.com.datapulse.ctiinsights.dto.LoginResponse;
import br.com.datapulse.ctiinsights.dto.UsuarioResponse;
import br.com.datapulse.ctiinsights.model.Perfil;
import br.com.datapulse.ctiinsights.model.StatusCadastro;
import br.com.datapulse.ctiinsights.model.Usuario;
import br.com.datapulse.ctiinsights.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    /** Todo cadastro novo nasce como CONSULTOR + PENDENTE, até o admin aprovar. */
    public UsuarioResponse cadastrar(CadastroRequest req) {
        String email = req.email().trim().toLowerCase();
        if (usuarioRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "E-mail já cadastrado");
        }
        Usuario usuario = Usuario.builder()
                .nome(req.nome().trim())
                .email(email)
                .senha(passwordEncoder.encode(req.senha()))
                .perfil(Perfil.CONSULTOR)
                .status(StatusCadastro.PENDENTE)
                .build();
        return UsuarioResponse.de(usuarioRepository.save(usuario));
    }

    public LoginResponse login(LoginRequest req) {
        Usuario usuario = usuarioRepository.findByEmail(req.email().trim().toLowerCase())
                .orElseThrow(() -> new BadCredentialsException("E-mail ou senha inválidos"));

        if (!passwordEncoder.matches(req.senha(), usuario.getSenha())) {
            throw new BadCredentialsException("E-mail ou senha inválidos");
        }
        if (usuario.getStatus() == StatusCadastro.PENDENTE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Cadastro aguardando aprovação do administrador");
        }
        if (usuario.getStatus() == StatusCadastro.REJEITADO) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cadastro não aprovado");
        }

        String token = jwtService.gerarToken(usuario);
        return new LoginResponse(token, "Bearer", usuario.getId(), usuario.getNome(),
                usuario.getEmail(), usuario.getPerfil().name(),
                System.currentTimeMillis() + jwtService.getExpiracaoMs());
    }
}

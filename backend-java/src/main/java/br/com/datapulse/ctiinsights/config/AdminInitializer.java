package br.com.datapulse.ctiinsights.config;

import br.com.datapulse.ctiinsights.model.Perfil;
import br.com.datapulse.ctiinsights.model.StatusCadastro;
import br.com.datapulse.ctiinsights.model.Usuario;
import br.com.datapulse.ctiinsights.repository.UsuarioRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

/** Cria o usuário admin na primeira execução, para poder aprovar os cadastros. */
@Slf4j
@Configuration
public class AdminInitializer {

    private static final String SENHA_PADRAO = "Admin@12345";
    private static final String JWT_PADRAO = "troque-esta-chave-por-uma-com-pelo-menos-32-caracteres";

    @Bean
    CommandLineRunner criarAdmin(UsuarioRepository repo,
                                 PasswordEncoder encoder,
                                 @Value("${admin.nome}") String nome,
                                 @Value("${admin.email}") String email,
                                 @Value("${admin.senha}") String senha,
                                 @Value("${jwt.secret}") String jwtSecret) {
        return args -> {
            if (JWT_PADRAO.equals(jwtSecret)) {
                log.warn("JWT_SECRET não foi definido: usando a chave padrão (NÃO use assim em produção).");
            }
            String emailNormalizado = email.trim().toLowerCase();
            if (repo.existsByEmail(emailNormalizado)) return;

            if (SENHA_PADRAO.equals(senha)) {
                log.warn("Admin criado com a senha padrão. Defina ADMIN_SENHA no ambiente de produção.");
            }
            repo.save(Usuario.builder()
                    .nome(nome)
                    .email(emailNormalizado)
                    .senha(encoder.encode(senha))
                    .perfil(Perfil.ADMIN)
                    .status(StatusCadastro.APROVADO)
                    .build());
            log.info("Usuário admin criado: {}", emailNormalizado);
        };
    }
}

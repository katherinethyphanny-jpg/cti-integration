package br.com.datapulse.ctiinsights.config;

import br.com.datapulse.ctiinsights.model.Perfil;
import br.com.datapulse.ctiinsights.model.StatusCadastro;
import br.com.datapulse.ctiinsights.model.Usuario;
import br.com.datapulse.ctiinsights.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

/** Cria o usuário admin na primeira execução, para poder aprovar os cadastros. */
@Configuration
public class AdminInitializer {

    @Bean
    CommandLineRunner criarAdmin(UsuarioRepository repo,
                                 PasswordEncoder encoder,
                                 @Value("${admin.nome}") String nome,
                                 @Value("${admin.email}") String email,
                                 @Value("${admin.senha}") String senha) {
        return args -> {
            if (!repo.existsByEmail(email)) {
                repo.save(Usuario.builder()
                        .nome(nome)
                        .email(email)
                        .senha(encoder.encode(senha))
                        .perfil(Perfil.ADMIN)
                        .status(StatusCadastro.APROVADO)
                        .build());
            }
        };
    }
}

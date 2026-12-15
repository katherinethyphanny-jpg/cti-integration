package br.com.datapulse.ctiinsights.service;

import br.com.datapulse.ctiinsights.dto.UsuarioResponse;
import br.com.datapulse.ctiinsights.model.Perfil;
import br.com.datapulse.ctiinsights.model.StatusCadastro;
import br.com.datapulse.ctiinsights.model.Usuario;
import br.com.datapulse.ctiinsights.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UsuarioRepository usuarioRepository;

    /** Pendentes, do mais antigo para o mais novo. */
    @Transactional(readOnly = true)
    public List<UsuarioResponse> listarPendentes() {
        return usuarioRepository.findByStatusOrderByCriadoEmAsc(StatusCadastro.PENDENTE)
                .stream().map(UsuarioResponse::de).toList();
    }

    @Transactional
    public UsuarioResponse aprovar(Long id) {
        return alterarStatus(id, StatusCadastro.APROVADO);
    }

    @Transactional
    public UsuarioResponse rejeitar(Long id) {
        return alterarStatus(id, StatusCadastro.REJEITADO);
    }

    private UsuarioResponse alterarStatus(Long id, StatusCadastro novoStatus) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
        if (usuario.getPerfil() == Perfil.ADMIN) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Não é possível alterar o status de um administrador");
        }
        usuario.setStatus(novoStatus);
        return UsuarioResponse.de(usuario);
    }
}

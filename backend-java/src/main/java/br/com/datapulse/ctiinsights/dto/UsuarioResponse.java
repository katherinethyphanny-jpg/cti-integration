package br.com.datapulse.ctiinsights.dto;

import br.com.datapulse.ctiinsights.model.Usuario;

public record UsuarioResponse(
        Long id,
        String nome,
        String email,
        String perfil,
        String status
) {
    public static UsuarioResponse de(Usuario u) {
        return new UsuarioResponse(u.getId(), u.getNome(), u.getEmail(),
                u.getPerfil().name(), u.getStatus().name());
    }
}

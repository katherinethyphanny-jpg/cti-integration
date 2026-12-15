package br.com.datapulse.ctiinsights.dto;

import br.com.datapulse.ctiinsights.model.Usuario;

import java.time.OffsetDateTime;
import java.time.ZoneId;

public record UsuarioResponse(
        Long id,
        String nome,
        String email,
        String perfil,
        String status,
        OffsetDateTime criadoEm
) {
    public static UsuarioResponse de(Usuario u) {
        return new UsuarioResponse(u.getId(), u.getNome(), u.getEmail(),
                u.getPerfil().name(), u.getStatus().name(),
                u.getCriadoEm() == null ? null : u.getCriadoEm().atZone(ZoneId.systemDefault()).toOffsetDateTime());
    }
}

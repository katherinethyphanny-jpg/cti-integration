package br.com.datapulse.ctiinsights.dto;

public record LoginResponse(
        String token,
        String tipo,
        Long id,
        String nome,
        String email,
        String perfil,
        long expiraEm
) {}

package br.com.codebrew.brewsight.dto;

import java.time.Instant;

public record LoginResponse(String token, String nome, String perfil, Instant expiraEm) {
}

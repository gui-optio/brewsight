package br.com.codebrew.brewsight.dto;

import br.com.codebrew.brewsight.model.Usuario;

// nunca devolve o hash da senha
public record UsuarioResponse(Integer id, String nome, String email, String perfil, boolean ativo) {

    public UsuarioResponse(Usuario u) {
        this(u.getId(), u.getNome(), u.getEmail(), u.getPerfil().getNome(), u.getAtivo());
    }
}

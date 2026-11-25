package br.com.codebrew.brewsight.dto;

// dados do formulário de usuário. No cadastro a senha é obrigatória;
// na edição, senha vazia mantém a atual. "ativo" só vale na edição
public record UsuarioRequest(String nome, String email, String perfil, String senha, Boolean ativo) {
}

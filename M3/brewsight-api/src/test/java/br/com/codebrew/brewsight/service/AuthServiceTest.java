package br.com.codebrew.brewsight.service;

import br.com.codebrew.brewsight.dto.LoginRequest;
import br.com.codebrew.brewsight.dto.LoginResponse;
import br.com.codebrew.brewsight.model.Perfil;
import br.com.codebrew.brewsight.model.Usuario;
import br.com.codebrew.brewsight.repository.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AuthServiceTest {

    private final BCryptPasswordEncoder codificador = new BCryptPasswordEncoder(4);
    private final UsuarioRepository repositorio = mock(UsuarioRepository.class);
    private final JwtEncoder criadorDeToken = mock(JwtEncoder.class);
    private final AuthService authService = new AuthService(repositorio, codificador, criadorDeToken);

    @BeforeEach
    void prepararToken() {
        Jwt token = Jwt.withTokenValue("token").header("alg", "HS256").claim("sub", "a").build();
        when(criadorDeToken.encode(any())).thenReturn(token);
    }

    private void cadastrar(boolean ativo) {
        Perfil perfil = mock(Perfil.class);
        when(perfil.getNome()).thenReturn("Gestor");
        Usuario usuario = mock(Usuario.class);
        when(usuario.getEmail()).thenReturn("gestor@teste");
        when(usuario.getNome()).thenReturn("Gestor");
        when(usuario.getPerfil()).thenReturn(perfil);
        when(usuario.getSenhaHash()).thenReturn(codificador.encode("senha-certa"));
        when(usuario.getAtivo()).thenReturn(ativo);
        when(repositorio.findByEmail("gestor@teste")).thenReturn(Optional.of(usuario));
    }

    @Test
    void senhaCorretaEntra() {
        cadastrar(true);
        LoginResponse sessao = authService.entrar(new LoginRequest("gestor@teste", "senha-certa")).orElseThrow();
        assertEquals("Gestor", sessao.perfil());
        assertEquals("token", sessao.token());
    }

    @Test
    void senhaErradaNaoEntra() {
        cadastrar(true);
        assertTrue(authService.entrar(new LoginRequest("gestor@teste", "errada")).isEmpty());
    }

    @Test
    void usuarioInativoNaoEntra() {
        cadastrar(false);
        assertTrue(authService.entrar(new LoginRequest("gestor@teste", "senha-certa")).isEmpty());
    }

    @Test
    void emailInexistenteNaoEntra() {
        when(repositorio.findByEmail("ninguem@teste")).thenReturn(Optional.empty());
        assertTrue(authService.entrar(new LoginRequest("ninguem@teste", "qualquer")).isEmpty());
    }

    @Test
    void camposVaziosNaoEntram() {
        assertTrue(authService.entrar(new LoginRequest(null, null)).isEmpty());
    }
}

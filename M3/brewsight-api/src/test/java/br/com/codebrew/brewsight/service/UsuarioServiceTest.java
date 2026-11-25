package br.com.codebrew.brewsight.service;

import br.com.codebrew.brewsight.dto.UsuarioRequest;
import br.com.codebrew.brewsight.model.Perfil;
import br.com.codebrew.brewsight.model.Usuario;
import br.com.codebrew.brewsight.repository.PerfilRepository;
import br.com.codebrew.brewsight.repository.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class UsuarioServiceTest {

    private final BCryptPasswordEncoder codificador = new BCryptPasswordEncoder(4);
    private final UsuarioRepository usuarios = mock(UsuarioRepository.class);
    private final PerfilRepository perfis = mock(PerfilRepository.class);
    private final UsuarioService service = new UsuarioService(usuarios, perfis, codificador);

    @BeforeEach
    void preparar() {
        for (String nome : new String[]{"Operacional", "Gestor", "Administrador"}) {
            Perfil perfil = mock(Perfil.class);
            when(perfil.getNome()).thenReturn(nome);
            when(perfis.findByNome(nome)).thenReturn(Optional.of(perfil));
        }
        when(usuarios.findByEmail(any())).thenReturn(Optional.empty());
        when(usuarios.save(any())).thenAnswer(chamada -> chamada.getArgument(0));
    }

    private Usuario existente(int id, String email, String perfil) {
        Usuario usuario = new Usuario();
        usuario.setNome("Existente");
        usuario.setEmail(email);
        usuario.setAtivo(true);
        usuario.setPerfil(perfis.findByNome(perfil).orElseThrow());
        Usuario comId = spy(usuario);
        doReturn(id).when(comId).getId();
        when(usuarios.findById(id)).thenReturn(Optional.of(comId));
        return comId;
    }

    @Test
    void cadastraComSenhaCriptografadaEEmailMinusculo() {
        var criado = service.cadastrar(new UsuarioRequest(" Nova Pessoa ", "Nova@BrewSight.com", "Gestor", "Cerveja2026", null));
        assertEquals("Nova Pessoa", criado.nome());
        assertEquals("nova@brewsight.com", criado.email());
        assertTrue(criado.ativo());
        verify(usuarios).save(argThat(u -> codificador.matches("Cerveja2026", u.getSenhaHash())));
    }

    @Test
    void recusaDadosInvalidos() {
        assertThrows(IllegalArgumentException.class, () -> service.cadastrar(new UsuarioRequest("A", "a@brewsight.com", "Gestor", "", null)));
        assertThrows(IllegalArgumentException.class, () -> service.cadastrar(new UsuarioRequest("A", "a@brewsight.com", "Gestor", "curta", null)));
        assertThrows(IllegalArgumentException.class, () -> service.cadastrar(new UsuarioRequest("A", "sem-arroba", "Gestor", "Cerveja2026", null)));
        assertThrows(IllegalArgumentException.class, () -> service.cadastrar(new UsuarioRequest("A", "a@brewsight.com", "Chefe", "Cerveja2026", null)));
        assertThrows(IllegalArgumentException.class, () -> service.cadastrar(new UsuarioRequest(" ", "a@brewsight.com", "Gestor", "Cerveja2026", null)));
    }

    @Test
    void soAceitaEmailDaEmpresa() {
        assertThrows(IllegalArgumentException.class, () -> service.cadastrar(new UsuarioRequest("A", "a@gmail.com", "Gestor", "Cerveja2026", null)));
        assertThrows(IllegalArgumentException.class, () -> service.cadastrar(new UsuarioRequest("A", "a@brewsight.com.br", "Gestor", "Cerveja2026", null)));
        assertDoesNotThrow(() -> service.cadastrar(new UsuarioRequest("A", "maria.souza@brewsight.com", "Gestor", "Cerveja2026", null)));
    }

    @Test
    void recusaSenhaFraca() {
        for (String fraca : new String[]{"Cerv202", "12345678", "cerveja2026", "Cervejaria"}) {
            assertThrows(IllegalArgumentException.class, () -> UsuarioService.conferirSenha(fraca), fraca);
        }
        assertDoesNotThrow(() -> UsuarioService.conferirSenha("Cerveja2026"));
        assertDoesNotThrow(() -> UsuarioService.conferirSenha("Malte-71-lupulo"));
    }

    @Test
    void excluiOutroUsuarioMasNaoASiMesmo() {
        Usuario outro = existente(5, "op@brewsight.com", "Operacional");
        existente(1, "admin@brewsight.com", "Administrador");
        assertTrue(service.excluir(5, "admin@brewsight.com"));
        verify(usuarios).delete(outro);
        assertThrows(IllegalArgumentException.class, () -> service.excluir(1, "admin@brewsight.com"));
        when(usuarios.findById(99)).thenReturn(Optional.empty());
        assertFalse(service.excluir(99, "admin@brewsight.com"));
    }

    @Test
    void recusaEmailDeOutroUsuario() {
        Usuario outro = existente(7, "gestor@brewsight.com", "Gestor");
        when(usuarios.findByEmail("gestor@brewsight.com")).thenReturn(Optional.of(outro));
        assertThrows(IllegalArgumentException.class,
                () -> service.cadastrar(new UsuarioRequest("A", "gestor@brewsight.com", "Gestor", "Cerveja2026", null)));
    }

    @Test
    void editaPerfilESituacaoSemTrocarASenha() {
        Usuario usuario = existente(2, "op@brewsight.com", "Operacional");
        usuario.setSenhaHash("hash-antigo");
        var editado = service.editar(2, new UsuarioRequest("Existente", "op@brewsight.com", "Gestor", "", false), "admin@brewsight.com");
        assertEquals("Gestor", editado.orElseThrow().perfil());
        assertFalse(editado.get().ativo());
        assertEquals("hash-antigo", usuario.getSenhaHash());
    }

    @Test
    void administradorNaoSeTrancaParaFora() {
        existente(1, "admin@brewsight.com", "Administrador");
        assertThrows(IllegalArgumentException.class,
                () -> service.editar(1, new UsuarioRequest("Admin", "admin@brewsight.com", "Administrador", "", false), "admin@brewsight.com"));
        assertThrows(IllegalArgumentException.class,
                () -> service.editar(1, new UsuarioRequest("Admin", "admin@brewsight.com", "Gestor", "", true), "admin@brewsight.com"));
    }

    @Test
    void editarUsuarioQueNaoExisteVoltaVazio() {
        when(usuarios.findById(99)).thenReturn(Optional.empty());
        assertTrue(service.editar(99, new UsuarioRequest("A", "a@brewsight.com", "Gestor", "", true), "admin@brewsight.com").isEmpty());
    }
}

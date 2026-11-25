package br.com.codebrew.brewsight.controller;

import br.com.codebrew.brewsight.dto.UsuarioRequest;
import br.com.codebrew.brewsight.dto.UsuarioResponse;
import br.com.codebrew.brewsight.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

// todas as rotas daqui são só do Administrador (regra no SecurityConfig)
@Tag(name = "Usuários")
@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @Operation(summary = "Lista os usuários (somente Administrador)")
    @GetMapping
    public List<UsuarioResponse> listar() {
        return usuarioService.listar();
    }

    @Operation(summary = "Cadastra um usuário (somente Administrador)")
    @PostMapping
    public ResponseEntity<UsuarioResponse> cadastrar(@RequestBody UsuarioRequest dados) {
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioService.cadastrar(dados));
    }

    @Operation(summary = "Edita nome, e-mail, perfil, situação ou senha (somente Administrador)")
    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponse> editar(@PathVariable Integer id, @RequestBody UsuarioRequest dados,
                                                  @AuthenticationPrincipal Jwt token) {
        return usuarioService.editar(id, dados, token.getSubject())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Exclui um usuário de vez (somente Administrador)")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Integer id, @AuthenticationPrincipal Jwt token) {
        if (usuarioService.excluir(id, token.getSubject())) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    // dado inválido volta como 400 com a mensagem, para a tela mostrar ao usuário
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> dadosInvalidos(IllegalArgumentException erro) {
        return ResponseEntity.badRequest().body(Map.of("erro", erro.getMessage()));
    }
}

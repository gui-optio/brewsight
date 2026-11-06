package br.com.codebrew.brewsight.controller;

import br.com.codebrew.brewsight.dto.UsuarioResponse;
import br.com.codebrew.brewsight.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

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
}

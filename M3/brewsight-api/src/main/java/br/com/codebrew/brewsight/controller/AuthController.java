package br.com.codebrew.brewsight.controller;

import br.com.codebrew.brewsight.dto.LoginRequest;
import br.com.codebrew.brewsight.dto.LoginResponse;
import br.com.codebrew.brewsight.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Autenticação")
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @Operation(summary = "Entra com e-mail e senha e devolve o token")
    @SecurityRequirements
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> entrar(@RequestBody LoginRequest login) {
        return authService.entrar(login)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }
}

package br.com.codebrew.brewsight.service;

import br.com.codebrew.brewsight.dto.LoginRequest;
import br.com.codebrew.brewsight.dto.LoginResponse;
import br.com.codebrew.brewsight.model.Usuario;
import br.com.codebrew.brewsight.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;

@Service
public class AuthService {

    // o token dura um turno de trabalho
    static final Duration VALIDADE = Duration.ofHours(8);

    // conferido quando o e-mail não existe, para a resposta demorar o mesmo tempo
    // e não revelar quais e-mails têm cadastro
    private static final String HASH_FALSO = "$2y$10$1SxFM1hQEuCY0OGOIFg7T.LjqRXq3NglgCRSnlyp8Ycy1MMBNwW86";

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder codificador;
    private final JwtEncoder criadorDeToken;

    public AuthService(UsuarioRepository usuarioRepository, PasswordEncoder codificador, JwtEncoder criadorDeToken) {
        this.usuarioRepository = usuarioRepository;
        this.codificador = codificador;
        this.criadorDeToken = criadorDeToken;
    }

    // vazio quando o login falha, sem dizer se foi o e-mail ou a senha
    public Optional<LoginResponse> entrar(LoginRequest login) {
        if (login.email() == null || login.senha() == null) {
            return Optional.empty();
        }

        Optional<Usuario> usuario = usuarioRepository.findByEmail(login.email());
        String hash = usuario.map(Usuario::getSenhaHash).orElse(HASH_FALSO);
        boolean senhaCorreta = codificador.matches(login.senha(), hash);

        return usuario.filter(u -> senhaCorreta && u.getAtivo()).map(this::criarSessao);
    }

    private LoginResponse criarSessao(Usuario usuario) {
        Instant agora = Instant.now();
        Instant expiraEm = agora.plus(VALIDADE);
        String perfil = usuario.getPerfil().getNome();

        JwtClaimsSet dados = JwtClaimsSet.builder()
                .subject(usuario.getEmail())
                .issuedAt(agora)
                .expiresAt(expiraEm)
                .claim("perfil", perfil.toUpperCase())
                .build();
        JwsHeader cabecalho = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = criadorDeToken.encode(JwtEncoderParameters.from(cabecalho, dados)).getTokenValue();

        return new LoginResponse(token, usuario.getNome(), perfil, expiraEm);
    }
}

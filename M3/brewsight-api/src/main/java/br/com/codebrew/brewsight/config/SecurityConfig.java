package br.com.codebrew.brewsight.config;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;

@Configuration
public class SecurityConfig {

    private static final Logger log = LoggerFactory.getLogger(SecurityConfig.class);

    // quem pode fazer o quê: a regra mais específica vem primeiro
    @Bean
    SecurityFilterChain regras(HttpSecurity http) throws Exception {
        return http
                .cors(Customizer.withDefaults())
                // CSRF ataca cookies de sessão; aqui o token vai no cabeçalho, não há cookie
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(a -> a
                        .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll()
                        .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**").permitAll()
                        .requestMatchers("/api/usuarios/**").hasRole("ADMINISTRADOR")
                        .requestMatchers("/api/leituras/exportar").hasAnyRole("GESTOR", "ADMINISTRADOR")
                        .anyRequest().authenticated())
                .oauth2ResourceServer(o -> o.jwt(j -> j.jwtAuthenticationConverter(lerPerfilDoToken())))
                .build();
    }

    // transforma o campo "perfil" do token na permissão ROLE_<perfil> usada nas regras acima
    private JwtAuthenticationConverter lerPerfilDoToken() {
        JwtGrantedAuthoritiesConverter perfil = new JwtGrantedAuthoritiesConverter();
        perfil.setAuthoritiesClaimName("perfil");
        perfil.setAuthorityPrefix("ROLE_");

        JwtAuthenticationConverter conversor = new JwtAuthenticationConverter();
        conversor.setJwtGrantedAuthoritiesConverter(perfil);
        return conversor;
    }

    @Bean
    PasswordEncoder codificadorDeSenha() {
        return new BCryptPasswordEncoder();
    }

    // a chave assina os tokens: quem a tiver consegue se passar por qualquer usuário
    @Bean
    SecretKey chaveDoToken(@Value("${app.jwt.segredo}") String segredo) {
        byte[] bytes = segredo.getBytes(StandardCharsets.UTF_8);
        if (segredo.isBlank()) {
            log.warn("JWT_SEGREDO não definido: usando chave temporária, os logins caem ao reiniciar a API");
            bytes = new byte[32];
            new SecureRandom().nextBytes(bytes);
        } else if (bytes.length < 32) {
            throw new IllegalStateException("JWT_SEGREDO precisa ter pelo menos 32 caracteres");
        }
        return new SecretKeySpec(bytes, "HmacSHA256");
    }

    @Bean
    JwtEncoder criadorDeToken(SecretKey chaveDoToken) {
        return new NimbusJwtEncoder(new ImmutableSecret<>(chaveDoToken));
    }

    @Bean
    JwtDecoder leitorDeToken(SecretKey chaveDoToken) {
        return NimbusJwtDecoder.withSecretKey(chaveDoToken).macAlgorithm(MacAlgorithm.HS256).build();
    }
}

package br.com.codebrew.brewsight.config;

import br.com.codebrew.brewsight.controller.AuthController;
import br.com.codebrew.brewsight.controller.LeituraController;
import br.com.codebrew.brewsight.controller.UsuarioController;
import br.com.codebrew.brewsight.service.AuthService;
import br.com.codebrew.brewsight.service.ExportacaoService;
import br.com.codebrew.brewsight.service.LeituraService;
import br.com.codebrew.brewsight.service.UsuarioService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// passa pela configuração real de segurança, com tokens assinados de verdade
@WebMvcTest({LeituraController.class, UsuarioController.class, AuthController.class})
@Import({SecurityConfig.class, CorsConfig.class})
@TestPropertySource(properties = {"app.cors.origens=http://site.teste", "app.jwt.segredo=chave-de-teste-com-mais-de-32-caracteres"})
class RegrasDeAcessoTest {

    @Autowired private MockMvc mvc;
    @Autowired private JwtEncoder criadorDeToken;

    @MockitoBean private LeituraService leituraService;
    @MockitoBean private ExportacaoService exportacaoService;
    @MockitoBean private UsuarioService usuarioService;
    @MockitoBean private AuthService authService;

    private String token(String perfil, Instant expiraEm) {
        JwtClaimsSet dados = JwtClaimsSet.builder().subject("teste").expiresAt(expiraEm).claim("perfil", perfil).build();
        JwsHeader cabecalho = JwsHeader.with(MacAlgorithm.HS256).build();
        return "Bearer " + criadorDeToken.encode(JwtEncoderParameters.from(cabecalho, dados)).getTokenValue();
    }

    private String token(String perfil) {
        return token(perfil, Instant.now().plusSeconds(60));
    }

    private int statusDe(String url, String autorizacao) throws Exception {
        return mvc.perform(get(url).header("Authorization", autorizacao)).andReturn().getResponse().getStatus();
    }

    @Test
    void semTokenRecebe401() throws Exception {
        mvc.perform(get("/api/leituras")).andExpect(status().isUnauthorized());
    }

    @Test
    void tokenInvalidoRecebe401() throws Exception {
        mvc.perform(get("/api/leituras").header("Authorization", "Bearer abc")).andExpect(status().isUnauthorized());
    }

    @Test
    void tokenVencidoRecebe401() throws Exception {
        String vencido = token("GESTOR", Instant.now().minusSeconds(3600));
        mvc.perform(get("/api/leituras").header("Authorization", vencido)).andExpect(status().isUnauthorized());
    }

    @Test
    void operacionalConsultaMasNaoExportaNemVeUsuarios() throws Exception {
        assertEquals(200, statusDe("/api/leituras", token("OPERACIONAL")));
        assertEquals(403, statusDe("/api/leituras/exportar", token("OPERACIONAL")));
        assertEquals(403, statusDe("/api/usuarios", token("OPERACIONAL")));
    }

    @Test
    void gestorExportaMasNaoVeUsuarios() throws Exception {
        assertEquals(200, statusDe("/api/leituras/exportar", token("GESTOR")));
        assertEquals(403, statusDe("/api/usuarios", token("GESTOR")));
    }

    @Test
    void administradorAcessaTudo() throws Exception {
        assertEquals(200, statusDe("/api/leituras/exportar", token("ADMINISTRADOR")));
        assertEquals(200, statusDe("/api/usuarios", token("ADMINISTRADOR")));
    }

    @Test
    void soAdministradorCadastraEditaEExcluiUsuarios() throws Exception {
        String corpo = "{\"nome\":\"Novo\",\"email\":\"novo@brewsight.com\",\"perfil\":\"Gestor\",\"senha\":\"Cerveja2026\"}";
        for (String perfil : new String[]{"OPERACIONAL", "GESTOR"}) {
            mvc.perform(post("/api/usuarios").header("Authorization", token(perfil)).contentType("application/json").content(corpo))
                    .andExpect(status().isForbidden());
            mvc.perform(put("/api/usuarios/1").header("Authorization", token(perfil)).contentType("application/json").content(corpo))
                    .andExpect(status().isForbidden());
            mvc.perform(delete("/api/usuarios/1").header("Authorization", token(perfil)))
                    .andExpect(status().isForbidden());
        }
        mvc.perform(post("/api/usuarios").header("Authorization", token("ADMINISTRADOR")).contentType("application/json").content(corpo))
                .andExpect(status().isCreated());
    }

    @Test
    void preflightDoNavegadorPassaSemToken() throws Exception {
        mvc.perform(options("/api/leituras")
                        .header("Origin", "http://site.teste")
                        .header("Access-Control-Request-Method", "GET")
                        .header("Access-Control-Request-Headers", "authorization"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://site.teste"));
    }
}

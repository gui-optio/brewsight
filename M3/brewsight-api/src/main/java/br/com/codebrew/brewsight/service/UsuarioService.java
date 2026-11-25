package br.com.codebrew.brewsight.service;

import br.com.codebrew.brewsight.dto.UsuarioRequest;
import br.com.codebrew.brewsight.dto.UsuarioResponse;
import br.com.codebrew.brewsight.model.Perfil;
import br.com.codebrew.brewsight.model.Usuario;
import br.com.codebrew.brewsight.repository.PerfilRepository;
import br.com.codebrew.brewsight.repository.UsuarioRepository;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

// cadastro, edição e exclusão de usuários. Desativar bloqueia a entrada e guarda o cadastro;
// excluir apaga o registro de vez
@Service
public class UsuarioService {

    static final int SENHA_MINIMA = 8;
    static final String DOMINIO = "@brewsight.com";

    private final UsuarioRepository usuarioRepository;
    private final PerfilRepository perfilRepository;
    private final PasswordEncoder codificador;

    public UsuarioService(UsuarioRepository usuarioRepository, PerfilRepository perfilRepository, PasswordEncoder codificador) {
        this.usuarioRepository = usuarioRepository;
        this.perfilRepository = perfilRepository;
        this.codificador = codificador;
    }

    public List<UsuarioResponse> listar() {
        return usuarioRepository.findAll(Sort.by("nome")).stream().map(UsuarioResponse::new).toList();
    }

    public UsuarioResponse cadastrar(UsuarioRequest dados) {
        if (vazio(dados.senha())) {
            throw new IllegalArgumentException("Informe uma senha para o novo usuário.");
        }
        Usuario usuario = new Usuario();
        usuario.setAtivo(true);
        preencher(usuario, dados);
        return new UsuarioResponse(usuarioRepository.save(usuario));
    }

    // vazio quando o usuário não existe. emailDeQuemEdita vem do token de quem está logado
    public Optional<UsuarioResponse> editar(Integer id, UsuarioRequest dados, String emailDeQuemEdita) {
        Optional<Usuario> encontrado = usuarioRepository.findById(id);
        if (encontrado.isEmpty()) {
            return Optional.empty();
        }
        Usuario usuario = encontrado.get();

        // o administrador não pode se trancar para fora do sistema
        if (usuario.getEmail().equals(emailDeQuemEdita)) {
            if (Boolean.FALSE.equals(dados.ativo())) {
                throw new IllegalArgumentException("Você não pode desativar a sua própria conta.");
            }
            if (!"Administrador".equals(dados.perfil())) {
                throw new IllegalArgumentException("Você não pode tirar o perfil Administrador da sua própria conta.");
            }
        }

        if (dados.ativo() != null) {
            usuario.setAtivo(dados.ativo());
        }
        preencher(usuario, dados);
        return Optional.of(new UsuarioResponse(usuarioRepository.save(usuario)));
    }

    // false quando o usuário não existe. O administrador não pode excluir a própria conta
    public boolean excluir(Integer id, String emailDeQuemExclui) {
        Optional<Usuario> encontrado = usuarioRepository.findById(id);
        if (encontrado.isEmpty()) {
            return false;
        }
        if (encontrado.get().getEmail().equals(emailDeQuemExclui)) {
            throw new IllegalArgumentException("Você não pode excluir a sua própria conta.");
        }
        usuarioRepository.delete(encontrado.get());
        return true;
    }

    // confere os dados e copia para o usuário; a senha só muda se vier preenchida
    private void preencher(Usuario usuario, UsuarioRequest dados) {
        if (vazio(dados.nome())) {
            throw new IllegalArgumentException("Informe o nome.");
        }
        String email = vazio(dados.email()) ? "" : dados.email().trim().toLowerCase();
        // só e-mails da empresa: letras, números, ponto, hífen ou _ antes de @brewsight.com
        if (!email.matches("[a-z0-9._-]+@brewsight\\.com")) {
            throw new IllegalArgumentException("O e-mail precisa terminar em " + DOMINIO + ".");
        }
        Optional<Usuario> dono = usuarioRepository.findByEmail(email);
        if (dono.isPresent() && !dono.get().getId().equals(usuario.getId())) {
            throw new IllegalArgumentException("Já existe um usuário com este e-mail.");
        }
        Perfil perfil = perfilRepository.findByNome(dados.perfil() == null ? "" : dados.perfil())
                .orElseThrow(() -> new IllegalArgumentException("Escolha o perfil: Operacional, Gestor ou Administrador."));

        if (!vazio(dados.senha())) {
            conferirSenha(dados.senha());
            usuario.setSenhaHash(codificador.encode(dados.senha()));
        }
        usuario.setNome(dados.nome().trim());
        usuario.setEmail(email);
        usuario.setPerfil(perfil);
    }

    // regras mínimas de segurança. A tela mostra as mesmas regras em src/lib/senha.ts
    static void conferirSenha(String senha) {
        if (senha.length() < SENHA_MINIMA) {
            throw new IllegalArgumentException("A senha precisa ter pelo menos " + SENHA_MINIMA + " caracteres.");
        }
        if (!senha.matches(".*[A-Z].*")) {
            throw new IllegalArgumentException("A senha precisa ter pelo menos uma letra maiúscula.");
        }
        if (!senha.matches(".*[0-9].*")) {
            throw new IllegalArgumentException("A senha precisa ter pelo menos um número.");
        }
    }

    private static boolean vazio(String texto) {
        return texto == null || texto.isBlank();
    }
}

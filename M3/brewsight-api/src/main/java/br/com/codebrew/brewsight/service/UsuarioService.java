package br.com.codebrew.brewsight.service;

import br.com.codebrew.brewsight.dto.UsuarioResponse;
import br.com.codebrew.brewsight.repository.UsuarioRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;

    public UsuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public List<UsuarioResponse> listar() {
        return usuarioRepository.findAll(Sort.by("nome")).stream().map(UsuarioResponse::new).toList();
    }
}

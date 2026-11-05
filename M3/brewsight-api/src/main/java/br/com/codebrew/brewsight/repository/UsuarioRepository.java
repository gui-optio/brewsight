package br.com.codebrew.brewsight.repository;

import br.com.codebrew.brewsight.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UsuarioRepository extends JpaRepository<Usuario, Integer> {
}

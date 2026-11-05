package br.com.codebrew.brewsight.repository;

import br.com.codebrew.brewsight.model.Perfil;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PerfilRepository extends JpaRepository<Perfil, Integer> {
}

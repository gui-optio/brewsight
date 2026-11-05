package br.com.codebrew.brewsight.repository;

import br.com.codebrew.brewsight.model.Turno;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TurnoRepository extends JpaRepository<Turno, Integer> {
}

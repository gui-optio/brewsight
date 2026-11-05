package br.com.codebrew.brewsight.repository;

import br.com.codebrew.brewsight.model.Planta;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlantaRepository extends JpaRepository<Planta, Integer> {
}

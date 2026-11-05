package br.com.codebrew.brewsight.repository;

import br.com.codebrew.brewsight.model.Equipamento;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EquipamentoRepository extends JpaRepository<Equipamento, Integer> {
}

package br.com.codebrew.brewsight.repository;

import br.com.codebrew.brewsight.model.Leitura;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface LeituraRepository extends JpaRepository<Leitura, Integer> {

    // filtro opcional: o parâmetro que vier nulo é ignorado
    String FILTRO = """
            select l from Leitura l
            where (:etapa is null or l.etapa.nome = :etapa)
              and (:inicio is null or l.dataHora >= :inicio)
              and (:fim is null or l.dataHora < :fim)
            """;

    @Query(FILTRO)
    Page<Leitura> buscar(@Param("etapa") String etapa,
                         @Param("inicio") LocalDateTime inicio,
                         @Param("fim") LocalDateTime fim,
                         Pageable pageable);

    @Query(FILTRO)
    List<Leitura> buscarTodas(@Param("etapa") String etapa,
                              @Param("inicio") LocalDateTime inicio,
                              @Param("fim") LocalDateTime fim);
}

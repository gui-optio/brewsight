package br.com.codebrew.brewsight.service;

import br.com.codebrew.brewsight.dto.LeituraResponse;
import br.com.codebrew.brewsight.model.Leitura;
import br.com.codebrew.brewsight.repository.LeituraRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class LeituraService {

    private final LeituraRepository leituraRepository;
    private final AlarmeService alarmeService;

    public LeituraService(LeituraRepository leituraRepository, AlarmeService alarmeService) {
        this.leituraRepository = leituraRepository;
        this.alarmeService = alarmeService;
    }

    public Page<LeituraResponse> listar(String etapa, LocalDate inicio, LocalDate fim, Pageable pageable) {
        return leituraRepository.buscar(etapa, inicioDoDia(inicio), fimDoDia(fim), pageable)
                .map(this::converter);
    }

    public List<LeituraResponse> listarTodas(String etapa, LocalDate inicio, LocalDate fim) {
        Pageable tudo = Pageable.unpaged(Sort.by(Sort.Direction.DESC, "dataHora"));
        return listar(etapa, inicio, fim, tudo).getContent();
    }

    public Optional<LeituraResponse> buscarPorId(Integer id) {
        return leituraRepository.findById(id).map(this::converter);
    }

    private LeituraResponse converter(Leitura leitura) {
        return new LeituraResponse(leitura, alarmeService.verificar(leitura));
    }

    // as datas chegam sem hora; o fim inclui o dia inteiro
    static LocalDateTime inicioDoDia(LocalDate data) {
        return data == null ? null : data.atStartOfDay();
    }

    static LocalDateTime fimDoDia(LocalDate data) {
        return data == null ? null : data.plusDays(1).atStartOfDay();
    }
}

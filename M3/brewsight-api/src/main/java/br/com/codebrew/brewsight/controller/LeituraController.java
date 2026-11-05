package br.com.codebrew.brewsight.controller;

import br.com.codebrew.brewsight.dto.LeituraResponse;
import br.com.codebrew.brewsight.service.LeituraService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/leituras")
public class LeituraController {

    private final LeituraService leituraService;

    public LeituraController(LeituraService leituraService) {
        this.leituraService = leituraService;
    }

    // exemplo: /api/leituras?etapa=Envase&inicio=2026-03-01&fim=2026-03-31&page=0&size=20
    @GetMapping
    public Page<LeituraResponse> listar(
            @RequestParam(required = false) String etapa,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim,
            @PageableDefault(size = 20, sort = "dataHora", direction = Sort.Direction.DESC) Pageable pageable) {
        return leituraService.listar(etapa, inicio, fim, pageable);
    }

    @GetMapping("/{id}")
    public ResponseEntity<LeituraResponse> buscarPorId(@PathVariable Integer id) {
        return leituraService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}

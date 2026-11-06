package br.com.codebrew.brewsight.controller;

import br.com.codebrew.brewsight.dto.LeituraResponse;
import br.com.codebrew.brewsight.service.ExportacaoService;
import br.com.codebrew.brewsight.service.LeituraService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@Tag(name = "Leituras")
@RestController
@RequestMapping("/api/leituras")
public class LeituraController {

    private final LeituraService leituraService;
    private final ExportacaoService exportacaoService;

    public LeituraController(LeituraService leituraService, ExportacaoService exportacaoService) {
        this.leituraService = leituraService;
        this.exportacaoService = exportacaoService;
    }

    // exemplo: /api/leituras?etapa=Envase&inicio=2026-03-01&fim=2026-03-31&page=0&size=20
    @Operation(summary = "Lista as leituras com filtros e paginação")
    @GetMapping
    public Page<LeituraResponse> listar(
            @Parameter(description = "Nome da etapa, sem acento: Brassagem, Fermentacao, Maturacao ou Envase")
            @RequestParam(required = false) String etapa,
            @Parameter(description = "Data inicial, no formato AAAA-MM-DD")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @Parameter(description = "Data final, incluída na busca, no formato AAAA-MM-DD")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim,
            @ParameterObject @PageableDefault(size = 20, sort = "dataHora", direction = Sort.Direction.DESC) Pageable pageable) {
        return leituraService.listar(etapa, inicio, fim, pageable);
    }

    @Operation(summary = "Exporta em CSV as leituras filtradas (Gestor e Administrador)")
    @GetMapping(value = "/exportar", produces = "text/csv;charset=UTF-8")
    public ResponseEntity<String> exportar(
            @Parameter(description = "Nome da etapa, sem acento: Brassagem, Fermentacao, Maturacao ou Envase")
            @RequestParam(required = false) String etapa,
            @Parameter(description = "Data inicial, no formato AAAA-MM-DD")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @Parameter(description = "Data final, incluída na busca, no formato AAAA-MM-DD")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"leituras-brewsight.csv\"")
                .body(exportacaoService.gerarCsv(etapa, inicio, fim));
    }

    @Operation(summary = "Busca uma leitura pelo código")
    @GetMapping("/{id}")
    public ResponseEntity<LeituraResponse> buscarPorId(@PathVariable Integer id) {
        return leituraService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}

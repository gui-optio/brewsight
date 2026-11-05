package br.com.codebrew.brewsight.controller;

import br.com.codebrew.brewsight.dto.IndicadoresResponse;
import br.com.codebrew.brewsight.service.IndicadorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@Tag(name = "Indicadores")
@RestController
@RequestMapping("/api/indicadores")
public class IndicadorController {

    private final IndicadorService indicadorService;

    public IndicadorController(IndicadorService indicadorService) {
        this.indicadorService = indicadorService;
    }

    @Operation(summary = "Calcula os indicadores das leituras filtradas")
    @GetMapping
    public IndicadoresResponse calcular(
            @Parameter(description = "Nome da etapa, sem acento: Brassagem, Fermentacao, Maturacao ou Envase")
            @RequestParam(required = false) String etapa,
            @Parameter(description = "Data inicial, no formato AAAA-MM-DD")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @Parameter(description = "Data final, incluída na busca, no formato AAAA-MM-DD")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim) {
        return indicadorService.calcular(etapa, inicio, fim);
    }
}

package br.com.codebrew.brewsight.dto;

import java.util.Map;

public record IndicadoresResponse(
        int totalLeituras,
        Map<String, Integer> leiturasPorStatus,
        double percentualAprovado,
        Map<String, Double> temperaturaMediaPorEtapa,
        int leiturasComAlarme
) {
}

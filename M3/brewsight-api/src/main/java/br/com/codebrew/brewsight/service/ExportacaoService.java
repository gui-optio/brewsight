package br.com.codebrew.brewsight.service;

import br.com.codebrew.brewsight.dto.LeituraResponse;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ExportacaoService {

    private static final String CABECALHO = "ID;Data e hora;Etapa;Turno;Status;Temperatura (°C);Pressão (bar);"
            + "Densidade (g/mL);Oxigênio (ppm);pH;Tempo de processo (h);Atenuação (%);Conformidade (%);Alarmes";

    private static final DateTimeFormatter DATA_HORA = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    // o banco guarda os nomes sem acento
    private static final Map<String, String> NOMES = Map.of(
            "Fermentacao", "Fermentação",
            "Maturacao", "Maturação",
            "Observacao", "Observação",
            "Manha", "Manhã"
    );

    private final LeituraService leituraService;

    public ExportacaoService(LeituraService leituraService) {
        this.leituraService = leituraService;
    }

    // ponto e vírgula e vírgula decimal: é o que o Excel em português abre em colunas.
    // o ﻿ avisa o Excel que o arquivo é UTF-8, senão os acentos quebram
    public String gerarCsv(String etapa, LocalDate inicio, LocalDate fim) {
        List<LeituraResponse> leituras = leituraService.listarTodas(etapa, inicio, fim);
        String linhas = leituras.stream().map(this::linha).collect(Collectors.joining("\r\n"));
        return "﻿" + CABECALHO + "\r\n" + linhas;
    }

    String linha(LeituraResponse l) {
        return String.join(";",
                String.valueOf(l.id()),
                l.dataHora().format(DATA_HORA),
                nome(l.etapa()),
                nome(l.turno()),
                nome(l.status()),
                decimal(l.temperaturaC()),
                decimal(l.pressaoBar()),
                decimal(l.densidadeGMl()),
                decimal(l.oxigenioPpm()),
                decimal(l.ph()),
                decimal(l.tempoProcessoH()),
                decimal(l.atenuacaoPct()),
                decimal(l.conformidadePct()),
                alarmes(l.alarmes()));
    }

    private String nome(String valor) {
        return NOMES.getOrDefault(valor, valor);
    }

    private String decimal(Double valor) {
        return String.valueOf(valor).replace('.', ',');
    }

    private String alarmes(List<String> alarmes) {
        String texto = String.join(" | ", alarmes).replaceAll("(\\d)\\.(\\d)", "$1,$2");
        return "\"" + texto.replace("\"", "\"\"") + "\"";
    }
}

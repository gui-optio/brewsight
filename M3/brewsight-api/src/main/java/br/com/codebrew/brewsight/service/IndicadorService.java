package br.com.codebrew.brewsight.service;

import br.com.codebrew.brewsight.dto.IndicadoresResponse;
import br.com.codebrew.brewsight.model.Leitura;
import br.com.codebrew.brewsight.repository.LeituraRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class IndicadorService {

    private final LeituraRepository leituraRepository;
    private final AlarmeService alarmeService;

    public IndicadorService(LeituraRepository leituraRepository, AlarmeService alarmeService) {
        this.leituraRepository = leituraRepository;
        this.alarmeService = alarmeService;
    }

    public IndicadoresResponse calcular(String etapa, LocalDate inicio, LocalDate fim) {
        List<Leitura> leituras = leituraRepository.buscarTodas(etapa,
                LeituraService.inicioDoDia(inicio), LeituraService.fimDoDia(fim));
        return calcular(leituras);
    }

    IndicadoresResponse calcular(List<Leitura> leituras) {
        Map<String, Integer> porStatus = new LinkedHashMap<>();
        Map<String, Double> somaTemperatura = new LinkedHashMap<>();
        Map<String, Integer> qtdPorEtapa = new LinkedHashMap<>();
        int comAlarme = 0;

        for (Leitura l : leituras) {
            String status = l.getStatus().getNome();
            porStatus.put(status, porStatus.getOrDefault(status, 0) + 1);

            String etapa = l.getEtapa().getNome();
            somaTemperatura.put(etapa, somaTemperatura.getOrDefault(etapa, 0.0) + l.getTemperaturaC());
            qtdPorEtapa.put(etapa, qtdPorEtapa.getOrDefault(etapa, 0) + 1);

            if (!alarmeService.verificar(l).isEmpty()) {
                comAlarme++;
            }
        }

        Map<String, Double> temperaturaMedia = new LinkedHashMap<>();
        for (String etapa : somaTemperatura.keySet()) {
            temperaturaMedia.put(etapa, arredondar(somaTemperatura.get(etapa) / qtdPorEtapa.get(etapa)));
        }

        double percentualAprovado = 0;
        if (!leituras.isEmpty()) {
            percentualAprovado = arredondar(porStatus.getOrDefault("Aprovado", 0) * 100.0 / leituras.size());
        }

        return new IndicadoresResponse(leituras.size(), porStatus, percentualAprovado, temperaturaMedia, comAlarme);
    }

    private double arredondar(double valor) {
        return Math.round(valor * 100) / 100.0;
    }
}

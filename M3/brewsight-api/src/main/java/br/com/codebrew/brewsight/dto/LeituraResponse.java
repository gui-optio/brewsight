package br.com.codebrew.brewsight.dto;

import br.com.codebrew.brewsight.model.Leitura;

import java.time.LocalDateTime;
import java.util.List;

// o que a API devolve de cada leitura: os nomes no lugar dos ids e os alarmes
public record LeituraResponse(
        Integer id,
        LocalDateTime dataHora,
        String etapa,
        String turno,
        String status,
        Double temperaturaC,
        Double pressaoBar,
        Double densidadeGMl,
        Double oxigenioPpm,
        Double ph,
        Double tempoProcessoH,
        Double atenuacaoPct,
        Double conformidadePct,
        List<String> alarmes
) {
    public LeituraResponse(Leitura l, List<String> alarmes) {
        this(l.getId(), l.getDataHora(), l.getEtapa().getNome(), l.getTurno().getNome(),
                l.getStatus().getNome(), l.getTemperaturaC(), l.getPressaoBar(), l.getDensidadeGMl(),
                l.getOxigenioPpm(), l.getPh(), l.getTempoProcessoH(), l.getAtenuacaoPct(),
                l.getConformidadePct(), alarmes);
    }
}

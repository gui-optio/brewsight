package br.com.codebrew.brewsight.service;

import br.com.codebrew.brewsight.model.Leitura;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class AlarmeService {

    // faixa normal de temperatura de cada etapa, em °C {mínimo, máximo}
    private static final Map<String, double[]> FAIXA_TEMPERATURA = Map.of(
            "Brassagem", new double[]{60, 72},
            "Fermentacao", new double[]{8, 15},
            "Maturacao", new double[]{0, 6},
            "Envase", new double[]{0, 8}
    );

    // no dataset todos os lotes reprovados têm oxigênio acima de 1,25 ppm
    public static final double OXIGENIO_MAXIMO = 1.25;

    public static final double CONFORMIDADE_MINIMA = 90.0;

    public List<String> verificar(Leitura leitura) {
        List<String> alarmes = new ArrayList<>();

        double[] faixa = FAIXA_TEMPERATURA.get(leitura.getEtapa().getNome());
        double temperatura = leitura.getTemperaturaC();
        if (faixa != null && (temperatura < faixa[0] || temperatura > faixa[1])) {
            alarmes.add("Temperatura fora da faixa da etapa (" + faixa[0] + " a " + faixa[1] + " °C)");
        }

        if (leitura.getOxigenioPpm() > OXIGENIO_MAXIMO) {
            alarmes.add("Oxigênio acima de " + OXIGENIO_MAXIMO + " ppm: risco de reprovação");
        }

        if (leitura.getConformidadePct() < CONFORMIDADE_MINIMA) {
            alarmes.add("Conformidade abaixo de " + CONFORMIDADE_MINIMA + "%");
        }

        return alarmes;
    }
}

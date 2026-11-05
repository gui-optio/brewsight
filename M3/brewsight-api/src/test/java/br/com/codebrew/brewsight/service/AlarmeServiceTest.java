package br.com.codebrew.brewsight.service;

import br.com.codebrew.brewsight.model.EtapaProducao;
import br.com.codebrew.brewsight.model.Leitura;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AlarmeServiceTest {

    private final AlarmeService alarmeService = new AlarmeService();

    @Test
    void leituraNormalNaoTemAlarme() {
        Leitura leitura = new Leitura(new EtapaProducao("Fermentacao"), 11.9, 0.5, 95.0);

        assertTrue(alarmeService.verificar(leitura).isEmpty());
    }

    @Test
    void temperaturaAltaNaFermentacaoGeraAlarme() {
        Leitura leitura = new Leitura(new EtapaProducao("Fermentacao"), 16.6, 0.5, 95.0);

        List<String> alarmes = alarmeService.verificar(leitura);

        assertEquals(1, alarmes.size());
        assertTrue(alarmes.get(0).startsWith("Temperatura"));
    }

    @Test
    void mesmaTemperaturaEhNormalNaBrassagem() {
        Leitura leitura = new Leitura(new EtapaProducao("Brassagem"), 66.0, 0.5, 95.0);

        assertTrue(alarmeService.verificar(leitura).isEmpty());
    }

    @Test
    void oxigenioAltoEConformidadeBaixaGeramDoisAlarmes() {
        Leitura leitura = new Leitura(new EtapaProducao("Envase"), 4.5, 2.76, 85.0);

        assertEquals(2, alarmeService.verificar(leitura).size());
    }
}

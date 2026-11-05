package br.com.codebrew.brewsight.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;

// uma linha do dataset: as medidas de uma etapa em um momento
@Entity
@Table(name = "leitura")
public class Leitura {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_leitura")
    private Integer id;

    @Column(name = "data_hora")
    private LocalDateTime dataHora;

    @ManyToOne
    @JoinColumn(name = "id_etapa")
    private EtapaProducao etapa;

    @ManyToOne
    @JoinColumn(name = "id_turno")
    private Turno turno;

    @ManyToOne
    @JoinColumn(name = "id_status")
    private StatusLote status;

    @Column(name = "temperatura_c")
    private Double temperaturaC;

    @Column(name = "pressao_bar")
    private Double pressaoBar;

    @Column(name = "densidade_g_ml")
    private Double densidadeGMl;

    @Column(name = "oxigenio_ppm")
    private Double oxigenioPpm;

    private Double ph;

    @Column(name = "tempo_processo_h")
    private Double tempoProcessoH;

    @Column(name = "atenuacao_pct")
    private Double atenuacaoPct;

    @Column(name = "conformidade_pct")
    private Double conformidadePct;

    public Leitura() {
    }

    // usado nos testes
    public Leitura(EtapaProducao etapa, Double temperaturaC, Double oxigenioPpm, Double conformidadePct) {
        this.etapa = etapa;
        this.temperaturaC = temperaturaC;
        this.oxigenioPpm = oxigenioPpm;
        this.conformidadePct = conformidadePct;
    }

    public Integer getId() { return id; }
    public LocalDateTime getDataHora() { return dataHora; }
    public EtapaProducao getEtapa() { return etapa; }
    public Turno getTurno() { return turno; }
    public StatusLote getStatus() { return status; }
    public Double getTemperaturaC() { return temperaturaC; }
    public Double getPressaoBar() { return pressaoBar; }
    public Double getDensidadeGMl() { return densidadeGMl; }
    public Double getOxigenioPpm() { return oxigenioPpm; }
    public Double getPh() { return ph; }
    public Double getTempoProcessoH() { return tempoProcessoH; }
    public Double getAtenuacaoPct() { return atenuacaoPct; }
    public Double getConformidadePct() { return conformidadePct; }
}

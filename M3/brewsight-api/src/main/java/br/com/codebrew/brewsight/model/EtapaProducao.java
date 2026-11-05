package br.com.codebrew.brewsight.model;

import jakarta.persistence.*;

@Entity
@Table(name = "etapa_producao")
public class EtapaProducao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_etapa")
    private Integer id;

    private String nome;
    private Integer ordem;

    public EtapaProducao() {
    }

    // usado nos testes
    public EtapaProducao(String nome) {
        this.nome = nome;
    }

    public Integer getId() { return id; }
    public String getNome() { return nome; }
    public Integer getOrdem() { return ordem; }
}

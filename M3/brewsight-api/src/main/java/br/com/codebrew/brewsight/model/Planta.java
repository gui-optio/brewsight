package br.com.codebrew.brewsight.model;

import jakarta.persistence.*;

@Entity
@Table(name = "planta")
public class Planta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_planta")
    private Integer id;

    private String nome;
    private String cidade;
    private String uf;

    @Column(name = "capacidade_hl_ano")
    private Double capacidadeHlAno;

    public Integer getId() { return id; }
    public String getNome() { return nome; }
    public String getCidade() { return cidade; }
    public String getUf() { return uf; }
    public Double getCapacidadeHlAno() { return capacidadeHlAno; }
}

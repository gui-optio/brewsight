package br.com.codebrew.brewsight.model;

import jakarta.persistence.*;

@Entity
@Table(name = "linha_producao")
public class LinhaProducao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_linha")
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "id_planta")
    private Planta planta;

    private String nome;

    public Integer getId() { return id; }
    public Planta getPlanta() { return planta; }
    public String getNome() { return nome; }
}

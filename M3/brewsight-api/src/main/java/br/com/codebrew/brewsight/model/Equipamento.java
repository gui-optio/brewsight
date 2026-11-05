package br.com.codebrew.brewsight.model;

import jakarta.persistence.*;

@Entity
@Table(name = "equipamento")
public class Equipamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_equipamento")
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "id_linha")
    private LinhaProducao linha;

    private String codigo;
    private String nome;
    private String tipo;
    private String situacao;

    public Integer getId() { return id; }
    public LinhaProducao getLinha() { return linha; }
    public String getCodigo() { return codigo; }
    public String getNome() { return nome; }
    public String getTipo() { return tipo; }
    public String getSituacao() { return situacao; }
}

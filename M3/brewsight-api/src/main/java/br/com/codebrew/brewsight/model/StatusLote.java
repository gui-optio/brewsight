package br.com.codebrew.brewsight.model;

import jakarta.persistence.*;

@Entity
@Table(name = "status_lote")
public class StatusLote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_status")
    private Integer id;

    private String nome;

    public Integer getId() { return id; }
    public String getNome() { return nome; }
}

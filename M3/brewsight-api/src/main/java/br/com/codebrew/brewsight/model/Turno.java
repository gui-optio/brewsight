package br.com.codebrew.brewsight.model;

import jakarta.persistence.*;

@Entity
@Table(name = "turno")
public class Turno {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_turno")
    private Integer id;

    private String nome;

    public Integer getId() { return id; }
    public String getNome() { return nome; }
}

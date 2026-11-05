package br.com.codebrew.brewsight.model;

import jakarta.persistence.*;

@Entity
@Table(name = "perfil")
public class Perfil {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_perfil")
    private Integer id;

    private String nome;

    public Integer getId() { return id; }
    public String getNome() { return nome; }
}

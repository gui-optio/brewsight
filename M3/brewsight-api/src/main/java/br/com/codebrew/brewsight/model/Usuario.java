package br.com.codebrew.brewsight.model;

import jakarta.persistence.*;

@Entity
@Table(name = "usuario")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_usuario")
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "id_perfil")
    private Perfil perfil;

    private String nome;
    private String email;

    @Column(name = "senha_hash")
    private String senhaHash;

    private Boolean ativo;

    public Integer getId() { return id; }
    public Perfil getPerfil() { return perfil; }
    public String getNome() { return nome; }
    public String getEmail() { return email; }
    public String getSenhaHash() { return senhaHash; }
    public Boolean getAtivo() { return ativo; }

    public void setPerfil(Perfil perfil) { this.perfil = perfil; }
    public void setNome(String nome) { this.nome = nome; }
    public void setEmail(String email) { this.email = email; }
    public void setSenhaHash(String senhaHash) { this.senhaHash = senhaHash; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
}

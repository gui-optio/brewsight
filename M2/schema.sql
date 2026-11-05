-- BrewSight - Projeto Integrador 2ADS - Equipe CodeBrew
-- Script de criação do banco (MySQL 8)

DROP DATABASE IF EXISTS brewsight;
CREATE DATABASE brewsight;
USE brewsight;


-- Cadastros da fábrica (preenchidos pela aplicação)

CREATE TABLE planta (
  id_planta        INT AUTO_INCREMENT PRIMARY KEY,
  nome             VARCHAR(80) NOT NULL,
  cidade           VARCHAR(60) NOT NULL,
  uf               CHAR(2) NOT NULL,
  capacidade_hl_ano DECIMAL(12,2)
);

CREATE TABLE linha_producao (
  id_linha   INT AUTO_INCREMENT PRIMARY KEY,
  id_planta  INT NOT NULL,
  nome       VARCHAR(80) NOT NULL,
  FOREIGN KEY (id_planta) REFERENCES planta (id_planta)
);

CREATE TABLE equipamento (
  id_equipamento INT AUTO_INCREMENT PRIMARY KEY,
  id_linha       INT NOT NULL,
  codigo         VARCHAR(20) NOT NULL UNIQUE,
  nome           VARCHAR(80) NOT NULL,
  tipo           VARCHAR(40) NOT NULL,
  situacao       VARCHAR(15) NOT NULL DEFAULT 'Operando',
  FOREIGN KEY (id_linha) REFERENCES linha_producao (id_linha)
);


-- Login

CREATE TABLE perfil (
  id_perfil INT AUTO_INCREMENT PRIMARY KEY,
  nome      VARCHAR(30) NOT NULL UNIQUE
);

CREATE TABLE usuario (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  id_perfil  INT NOT NULL,
  nome       VARCHAR(100) NOT NULL,
  email      VARCHAR(120) NOT NULL UNIQUE,
  senha_hash VARCHAR(72) NOT NULL,  -- senha guardada com BCrypt, nunca em texto
  ativo      BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (id_perfil) REFERENCES perfil (id_perfil)
);


-- Dados do dataset (06_qualidade_cerveja_pilsen_industrial_tratado.csv)

CREATE TABLE etapa_producao (
  id_etapa INT AUTO_INCREMENT PRIMARY KEY,
  nome     VARCHAR(30) NOT NULL UNIQUE,
  ordem    INT NOT NULL  -- posição da etapa no processo, pra ordenar na tela
);

CREATE TABLE turno (
  id_turno INT AUTO_INCREMENT PRIMARY KEY,
  nome     VARCHAR(20) NOT NULL UNIQUE
);

CREATE TABLE status_lote (
  id_status INT AUTO_INCREMENT PRIMARY KEY,
  nome      VARCHAR(20) NOT NULL UNIQUE
);

-- cada linha do CSV vira uma linha desta tabela
CREATE TABLE leitura (
  id_leitura       INT AUTO_INCREMENT PRIMARY KEY,  -- igual ao id_registro do CSV
  data_hora        DATETIME NOT NULL,
  id_etapa         INT NOT NULL,
  id_turno         INT NOT NULL,
  id_status        INT NOT NULL,
  temperatura_c    DECIMAL(5,2) NOT NULL,
  pressao_bar      DECIMAL(5,2) NOT NULL,
  densidade_g_ml   DECIMAL(5,3) NOT NULL,
  oxigenio_ppm     DECIMAL(5,2) NOT NULL,
  ph               DECIMAL(4,2) NOT NULL,
  tempo_processo_h DECIMAL(6,2) NOT NULL,
  atenuacao_pct    DECIMAL(5,2) NOT NULL,
  conformidade_pct DECIMAL(5,2) NOT NULL,
  FOREIGN KEY (id_etapa)  REFERENCES etapa_producao (id_etapa),
  FOREIGN KEY (id_turno)  REFERENCES turno (id_turno),
  FOREIGN KEY (id_status) REFERENCES status_lote (id_status),
  CHECK (atenuacao_pct BETWEEN 0 AND 100),
  CHECK (conformidade_pct BETWEEN 0 AND 100)
);

-- o dashboard filtra quase sempre por data
CREATE INDEX idx_leitura_data ON leitura (data_hora);


-- Dados iniciais

INSERT INTO planta (nome, cidade, uf, capacidade_hl_ano) VALUES
  ('Planta I - São Caetano do Sul', 'São Caetano do Sul', 'SP', 2000000),
  ('Planta II - Jundiaí',           'Jundiaí',            'SP',  900000),
  ('Planta III - Ponta Grossa',     'Ponta Grossa',       'PR', 1300000);

INSERT INTO perfil (nome) VALUES ('Administrador'), ('Gestor'), ('Operacional');

INSERT INTO etapa_producao (nome, ordem) VALUES
  ('Brassagem', 1), ('Fermentacao', 2), ('Maturacao', 3), ('Envase', 4);

INSERT INTO turno (nome) VALUES ('Manha'), ('Tarde'), ('Noite');

INSERT INTO status_lote (nome) VALUES ('Aprovado'), ('Observacao'), ('Reprovado');

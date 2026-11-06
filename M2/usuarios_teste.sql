-- Usuários de teste, um por perfil. A senha dos três é: brewsight-teste
-- Só para ambiente local e demonstração. Em um banco acessível pela rede, troque
-- as senhas antes de usar: quem tem acesso a este repositório conhece esta.

USE brewsight;

INSERT INTO usuario (id_perfil, nome, email, senha_hash)
SELECT id_perfil, 'Ana Administradora', 'admin@brewsight.local', '$2y$10$omdkGxzG.g1m7k.5lSG5t.1g6BgGHRAXiXDYY5zFe.qNR30HzzqnK' FROM perfil WHERE nome = 'Administrador'
UNION ALL
SELECT id_perfil, 'Gabriel Gestor', 'gestor@brewsight.local', '$2y$10$omdkGxzG.g1m7k.5lSG5t.1g6BgGHRAXiXDYY5zFe.qNR30HzzqnK' FROM perfil WHERE nome = 'Gestor'
UNION ALL
SELECT id_perfil, 'Olívia Operacional', 'operacional@brewsight.local', '$2y$10$omdkGxzG.g1m7k.5lSG5t.1g6BgGHRAXiXDYY5zFe.qNR30HzzqnK' FROM perfil WHERE nome = 'Operacional';

# M3 - Base da aplicação

- `M3_modelo_classes_backend.pdf` - documento da entrega (modelo de classes + backend)
- `brewsight-api/` - código da API em Spring Boot
- `prints/` - prints de evidência do RDS (vocês tiram, nomes abaixo)

## 1. Criar o banco no RDS

No console da AWS, região **us-east-1 (N. Virginia)**:

1. **Billing > Budgets**: crie um orçamento de US$ 1 para receber e-mail se começar a cobrar.
2. **RDS > Create database**
   - Choose a database creation method: **Full configuration**
   - Engine: **MySQL** (versão 8.0 ou 8.4)
   - Templates: **Free tier**
   - DB instance identifier: `database-pi`
   - Master username: `admin` / Credentials management: **Self managed** e crie uma senha (anotem!)
   - Instance: **db.t3.micro** (ou db.t4g.micro), Storage: **20 GB**, desmarque *Storage autoscaling*
   - Connectivity > Public access: **Yes** (só por enquanto, para fazer a carga do computador)
   - VPC security group: **Create new**, nome `brewsight-rds-sg`
   - Additional configuration: desmarque *Enable automated backups* se quiser economizar
3. Clique em **Create database** e espere o status ficar **Available** (uns 10 minutos).
4. Clique na instância e copie o **Endpoint** (algo como `database-pi.xxxx.us-east-1.rds.amazonaws.com`).
5. Em **Connectivity & security**, clique no security group > **Edit inbound rules** e confira se tem a regra
   **MySQL/Aurora, porta 3306, Source: My IP**. Se não tiver, adicione.

## 2. Criar as tabelas e carregar os dados

No terminal, dentro da pasta `PI/M2`:

```bash
mysql -h ENDPOINT -u admin -p < schema.sql
```

Depois rode a carga passando os dados do RDS no próprio comando (assim a senha não fica no arquivo):

```bash
pip install pymysql
DB_HOST=ENDPOINT DB_USER=admin DB_PASSWORD=SUA_SENHA python3 carga_dataset.py
```

Tem que aparecer `5000 leituras inseridas`.

## 3. Evidências (salvar em `prints/`)

**01-rds-instancia.png** - print do console do RDS com a `database-pi` em *Available*.

**02-rds-contagem.png** - print do terminal com:

```bash
mysql -h ENDPOINT -u admin -p brewsight -e "
select 'planta', count(*) from planta union all
select 'perfil', count(*) from perfil union all
select 'etapa_producao', count(*) from etapa_producao union all
select 'turno', count(*) from turno union all
select 'status_lote', count(*) from status_lote union all
select 'leitura', count(*) from leitura;"
```

Esperado: 3, 3, 4, 3, 3 e 5000.

**brewsight_rds.sql** (o "arquivo db"), dentro da pasta `M3`:

```bash
mysqldump -h ENDPOINT -u admin -p --set-gtid-purged=OFF --no-tablespaces brewsight > brewsight_rds.sql
```

**03-api-lendo-rds.png** - API conectada no RDS (próxima seção), com o navegador aberto em
`http://localhost:8080/api/leituras/14`.

## 4. Rodar a API

Precisa do Java 21 ou mais novo. Dentro de `brewsight-api`:

```bash
# conectada no RDS
DB_URL=jdbc:mysql://ENDPOINT:3306/brewsight DB_USER=admin DB_PASSWORD=SUA_SENHA ./mvnw spring-boot:run

# ou no MySQL local (root sem senha)
./mvnw spring-boot:run
```

No Windows (PowerShell), defina as variáveis antes: `$env:DB_URL="jdbc:mysql://ENDPOINT:3306/brewsight"` etc.,
e rode `.\mvnw.cmd spring-boot:run`.

Endpoints para testar no navegador:

- http://localhost:8080/api/leituras
- http://localhost:8080/api/leituras?etapa=Envase&inicio=2026-03-01&fim=2026-03-31
- http://localhost:8080/api/leituras/14
- http://localhost:8080/api/indicadores
- http://localhost:8080/swagger-ui/index.html (documentação da API)

A partir da versão com login, as rotas de `/api` pedem token. No Swagger, use `POST /api/auth/login`, copie o `token` e cole em **Authorize**. Usuários de teste: `M2/usuarios_teste.sql`.

## 5. Depois da entrega

Para não gastar crédito: no RDS, **Actions > Stop temporarily** (a AWS religa sozinha depois de 7 dias)
ou apague a instância e recrie na M6 usando o `brewsight_rds.sql`.

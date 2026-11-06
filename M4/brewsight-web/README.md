# BrewSight Web

Interface do BrewSight em Next.js, publicada como site estático no S3.

## Rodar no computador

Com a API (`M3/brewsight-api`) no ar na porta 8080:

```bash
npm install
npm run dev
```

Abra http://localhost:3000 e entre com um usuário de `M2/usuarios_teste.sql`. O Next repassa `/api` para `http://localhost:8080`.
Para usar outra API: `API_LOCAL=http://endereco:8080 npm run dev`.

## Gerar o site para o S3

```bash
NEXT_PUBLIC_API_URL=http://ENDERECO_DA_EC2:8080 npm run build
```

O resultado fica em `out/`. Na API, inclua o endereço do site na variável `CORS_ORIGENS`.

import type { NextConfig } from "next";

const turbopack: NextConfig["turbopack"] = {
  rules: {
    "*.css": {
      loaders: ["@tailwindcss/turbopack"],
      as: "*.css",
    },
  },
};

// produção: site estático para o S3 (a pasta out/). trailingSlash gera
// leituras/index.html, que é o formato que o site estático do S3 sabe servir.
const producao: NextConfig = {
  output: "export",
  trailingSlash: true,
  turbopack,
};

// desenvolvimento: repassa /api para a API local, assim não precisa de CORS.
// rewrites não existem no export, por isso ficam só aqui.
const desenvolvimento: NextConfig = {
  turbopack,
  async rewrites() {
    return [
      {
        source: "/api/:caminho*",
        destination: `${process.env.API_LOCAL ?? "http://localhost:8080"}/api/:caminho*`,
      },
    ];
  },
};

export default process.env.NODE_ENV === "production" ? producao : desenvolvimento;

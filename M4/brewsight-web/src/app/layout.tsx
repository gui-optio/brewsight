import type { Metadata } from "next";
import { Fraunces, Geist } from "next/font/google";
import { Cabecalho } from "@/components/Cabecalho";
import { Guarda } from "@/components/Guarda";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
// SOFT: eixo da fonte que arredonda as serifas (ver globals.css)
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["SOFT"] });

export const metadata: Metadata = {
  title: { default: "BrewSight", template: "%s · BrewSight" },
  description: "Monitoramento de indicadores industriais da Cervejaria Steinbach.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geist.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col lg:h-dvh">
        <Cabecalho />
        <main className="flex flex-1 flex-col lg:min-h-0 lg:overflow-y-auto">
          <Guarda>{children}</Guarda>
        </main>
      </body>
    </html>
  );
}

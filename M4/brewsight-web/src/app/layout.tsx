import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Cabecalho } from "@/components/Cabecalho";
import { Guarda } from "@/components/Guarda";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "BrewSight", template: "%s · BrewSight" },
  description: "Monitoramento de indicadores industriais da Cervejaria Steinbach.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geist.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Cabecalho />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
          <Guarda>{children}</Guarda>
        </main>
      </body>
    </html>
  );
}

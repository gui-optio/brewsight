import type { Metadata } from "next";
import { Usuarios } from "@/components/Usuarios";

export const metadata: Metadata = { title: "Usuários" };

export default function Page() {
  return <Usuarios />;
}

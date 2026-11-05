import type { Metadata } from "next";
import { Leituras } from "@/components/Leituras";

export const metadata: Metadata = { title: "Leituras" };

export default function Page() {
  return <Leituras />;
}

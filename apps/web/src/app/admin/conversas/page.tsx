import type { Metadata } from "next";
import PainelConversas from "./PainelConversas";

export const metadata: Metadata = {
  title: "Conversas do chat — Naus Digital",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <PainelConversas />;
}

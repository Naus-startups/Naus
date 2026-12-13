"use client";

import { Analytics } from "@vercel/analytics/next";

// Vercel Web Analytics, sem contar as visitas ao painel interno (/admin)
export default function Estatisticas() {
  return (
    <Analytics
      beforeSend={(evento) => (new URL(evento.url).pathname.startsWith("/admin") ? null : evento)}
    />
  );
}

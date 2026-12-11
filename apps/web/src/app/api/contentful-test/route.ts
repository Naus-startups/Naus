import { connection, NextResponse } from "next/server";
import { diagnosticarContentful } from "@/lib/contentful/diagnostico";

// Teste da ligação ao Contentful. Só existe em desenvolvimento:
// em produção responde 404 para não expor a estrutura do CMS.
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ ok: false, erro: "Não encontrado." }, { status: 404 });
  }

  await connection();
  const resultado = await diagnosticarContentful();
  const estado = resultado.ok
    ? 200
    : resultado.erro.tipo === "configuracao"
      ? 500
      : resultado.erro.tipo === "limite"
        ? 503 // o SDK já repetiu o pedido; aqui só se pede para tentar mais tarde
        : 502;

  return NextResponse.json(resultado, {
    status: estado,
    headers: { "Cache-Control": "no-store", ...(estado === 503 ? { "Retry-After": "60" } : {}) },
  });
}

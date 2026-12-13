import { ImageResponse } from "next/og";
import { SIMBOLO_AZUL, SIMBOLO_PRETO } from "@/components/Logo";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Naus Digital — Sites, marcas e sistemas";

// Imagem que aparece ao partilhar o site no WhatsApp, Facebook, LinkedIn, etc.:
// símbolo e frase da marca sobre fundo branco.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 88,
          background: "#ffffff",
          color: "#070709",
        }}
      >
        <svg width="150" height="128" viewBox="0 0 385 328">
          <path d={SIMBOLO_AZUL} fill="#0141FB" />
          <path d={SIMBOLO_PRETO} fill="#070709" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 600, letterSpacing: -2, lineHeight: 1.05 }}>
            Levamos o seu negócio mais longe.
          </div>
          <div style={{ marginTop: 28, fontSize: 34, color: "#6b6b70" }}>
            Naus Digital · Sites, marcas e sistemas
          </div>
        </div>
      </div>
    ),
    size,
  );
}

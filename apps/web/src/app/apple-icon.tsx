import { ImageResponse } from "next/og";
import { SIMBOLO_AZUL, SIMBOLO_PRETO } from "@/components/Logo";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Ícone para o ecrã inicial do iPhone/iPad: símbolo sobre fundo branco.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
        }}
      >
        <svg width="116" height="99" viewBox="0 0 385 328">
          <path d={SIMBOLO_AZUL} fill="#0141FB" />
          <path d={SIMBOLO_PRETO} fill="#070709" />
        </svg>
      </div>
    ),
    size,
  );
}

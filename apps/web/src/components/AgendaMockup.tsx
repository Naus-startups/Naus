import Image from "next/image";

// Ilustração do Agenda+ feita em código: o sistema do espaço (janela de computador)
// e, por cima, o aplicativo do cliente (telemóvel). Cores tiradas do logótipo.
// Substituir por capturas reais quando existirem.
const AZUL = "bg-[#1652d6]";

const agendaDoDia = [
  { hora: "09:00", nome: "Ana Ferreira", servico: "Corte e brushing", estado: "Confirmada" },
  { hora: "10:30", nome: "João Silva", servico: "Barba", estado: "Confirmada" },
  { hora: "12:00", nome: "Marta Costa", servico: "Manicure", estado: "Nova" },
  { hora: "14:00", nome: "Pedro Lima", servico: "Corte", estado: "Confirmada" },
  { hora: "15:30", nome: "Rita Gomes", servico: "Coloração", estado: "Nova" },
];

const horarios = ["09:00", "10:30", "11:00", "14:00", "15:30", "17:00"];

function LogoAgenda({ className }: { className: string }) {
  return (
    <Image
      src="/agenda-plus.png"
      alt=""
      width={64}
      height={64}
      className={`shrink-0 rounded-[22%] ${className}`}
    />
  );
}

// Desenhada com 22rem de largura e ampliada com zoom em cada tamanho de ecrã,
// para ocupar ~92% da largura do cartão, tal como as imagens dos outros projetos.
export default function AgendaMockup() {
  return (
    <div
      aria-hidden
      className="relative w-[22rem] select-none pb-[16%] [zoom:0.82] sm:[zoom:1.55] md:[zoom:0.87] lg:[zoom:1.2] xl:[zoom:1.47] 2xl:[zoom:1.72]"
    >
      {/* Sistema do espaço */}
      <div className="w-[90%] overflow-hidden rounded-xl bg-white text-[#070709] shadow-[0_30px_60px_-20px_rgba(7,7,9,0.35)] ring-1 ring-black/5">
        <div className="flex items-center gap-1 bg-[#f2f2f4] px-2.5 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ff5f57]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#febc2e]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="flex">
          <div className="flex w-[22%] flex-col gap-1.5 bg-[#fafafb] p-2">
            <div className="flex items-center gap-1.5">
              <LogoAgenda className="h-4 w-4" />
              <span className="text-[0.5rem] font-semibold">Agenda+</span>
            </div>
            {["Agenda", "Clientes", "Serviços", "Relatórios"].map((item, i) => (
              <span
                key={item}
                className={`rounded-md px-1.5 py-1 text-[0.45rem] ${
                  i === 0 ? `${AZUL} font-medium text-white` : "text-[#6b6b70]"
                }`}
              >
                {item}
              </span>
            ))}
          </div>
          <div className="flex-1 p-2.5">
            <div className="flex items-baseline justify-between">
              <p className="text-[0.7rem] font-semibold tracking-tight">Hoje</p>
              <p className="text-[0.45rem] text-[#6b6b70]">5 marcações</p>
            </div>
            <div className="mt-1.5 space-y-1">
              {agendaDoDia.map((m) => (
                <div key={m.hora} className="flex items-center gap-1.5 rounded-md bg-[#f7f7f9] px-1.5 py-1">
                  <span className="w-6 text-[0.45rem] font-medium tabular-nums text-[#6b6b70]">{m.hora}</span>
                  <span className={`h-3.5 w-0.5 rounded-full ${AZUL}`} />
                  <span className="min-w-0 flex-1 truncate text-[0.5rem] font-medium">
                    {m.nome} <span className="font-normal text-[#6b6b70]">· {m.servico}</span>
                  </span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[0.4rem] font-medium ${
                      m.estado === "Nova" ? "bg-[#8fffc4] text-[#0b5c3a]" : "bg-[#1652d6]/10 text-[#1652d6]"
                    }`}
                  >
                    {m.estado}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Aplicativo do cliente */}
      <div className="absolute bottom-0 right-0 w-[34%] rounded-[1.6rem] bg-[#0b0b0d] p-[0.3rem] shadow-[0_30px_60px_-15px_rgba(7,7,9,0.5)]">
        <div className="relative overflow-hidden rounded-[1.35rem] bg-white px-2.5 pb-3 pt-6 text-[#070709]">
          <div className="absolute left-1/2 top-1.5 h-2.5 w-10 -translate-x-1/2 rounded-full bg-[#0b0b0d]" />
          <div className="flex items-center gap-1.5">
            <LogoAgenda className="h-5 w-5" />
            <div className="min-w-0">
              <p className="truncate text-[0.5rem] font-semibold">Studio Bela</p>
              <p className="text-[0.4rem] text-[#6b6b70]">Corte e brushing</p>
            </div>
          </div>
          <p className="mt-2.5 text-[0.65rem] font-semibold tracking-tight">Escolha a hora</p>
          <p className="text-[0.4rem] text-[#6b6b70]">Quarta, 16 de dezembro</p>
          <div className="mt-1.5 grid grid-cols-3 gap-1">
            {horarios.map((h) => (
              <span
                key={h}
                className={`rounded-md py-1 text-center text-[0.45rem] font-medium tabular-nums ${
                  h === "15:30" ? `${AZUL} text-white` : "bg-[#f2f2f4]"
                }`}
              >
                {h}
              </span>
            ))}
          </div>
          <div className={`mt-2.5 rounded-lg ${AZUL} py-1.5 text-center text-[0.5rem] font-semibold text-white`}>
            Confirmar marcação
          </div>
        </div>
      </div>

      {/* Notificação de marcação confirmada */}
      <div className="absolute bottom-[8%] left-[4%] flex w-[46%] items-center gap-1.5 rounded-xl bg-white/95 p-1.5 text-[#070709] shadow-[0_16px_32px_-10px_rgba(7,7,9,0.35)] backdrop-blur">
        <LogoAgenda className="h-5 w-5" />
        <div className="min-w-0">
          <p className="text-[0.5rem] font-semibold">Marcação confirmada</p>
          <p className="truncate text-[0.42rem] text-[#6b6b70]">Rita Gomes · hoje às 15:30</p>
        </div>
      </div>
    </div>
  );
}

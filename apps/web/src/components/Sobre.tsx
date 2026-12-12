import Contador from "@/components/Contador";
import TextoRico from "@/components/TextoRico";
import type { BlocoNaus } from "@/lib/contentful/types";

// Confirmar estes números antes de publicar.
// O "+" é acrescentado sempre à frente do valor, venha do código ou do Contentful.
const numerosPadrao = [
  { valor: "50", rotulo: "Projetos entregues" },
  { valor: "30", rotulo: "Clientes" },
];

// Contentful (etiqueta secaoSobre): título, texto e, em "referências",
// uma entrada por número (título → rótulo, número → valor)
export default function Sobre({ conteudo }: { conteudo?: BlocoNaus }) {
  const numerosCms = (conteudo?.referencias ?? [])
    .filter((ref) => ref.titulo && ref.numero !== null)
    .map((ref) => ({ valor: String(ref.numero), rotulo: ref.titulo! }));
  const numeros = numerosCms.length ? numerosCms : numerosPadrao;

  return (
    <section id="sobre" className="on-tile scroll-mt-18">
      <div className="container-x grid gap-14 py-24 md:grid-cols-12 md:items-center md:gap-10 md:py-36">
        <div className="md:col-span-7">
          <h2 className="reveal h-section max-w-[18ch]">
            {conteudo?.titulo ?? (
              <>
                Pequenos por escolha.{" "}
                <span className="text-muted">Exigentes por natureza.</span>
              </>
            )}
          </h2>
          {conteudo?.texto ? (
            <TextoRico
              documento={conteudo.texto}
              className="text-intro reveal mt-6 max-w-[40ch]"
            />
          ) : (
            <p className="text-intro reveal mt-6 max-w-[40ch]">
              Designers e programadores lado a lado, com poucos projetos de cada vez.
              Quem fala consigo é quem faz o trabalho.
            </p>
          )}
        </div>

        <dl className="reveal grid grid-cols-2 gap-4 md:col-span-5 md:gap-5">
          {numeros.map((item) => (
            <div key={item.rotulo} className="cartao flex aspect-square flex-col justify-between p-6 md:p-8">
              <dt className="label">{item.rotulo}</dt>
              <dd className="h-display tabular-nums">
                <span className="text-brand-ink">+</span>
                <Contador valor={item.valor} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

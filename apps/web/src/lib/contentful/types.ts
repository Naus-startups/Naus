import type { EntryFieldTypes, EntrySkeletonType } from "contentful";
import type { Document } from "@contentful/rich-text-types";

// Content Type "Naus Digital" tal como existe no Contentful (IDs técnicos reais).
// Atenção aos nomes: "numeroNusa", "referenciaNuas" e "midiaaNaus" estão assim no modelo.
export const TIPO_NAUS_DIGITAL = "nausDigital";

export type NausDigitalSkeleton = {
  contentTypeId: typeof TIPO_NAUS_DIGITAL;
  fields: {
    tituloNaus: EntryFieldTypes.Symbol;
    textosNaus: EntryFieldTypes.RichText;
    numeroNusa: EntryFieldTypes.Integer;
    midiaaNaus: EntryFieldTypes.AssetLink;
    referenciaNuas: EntryFieldTypes.Array<EntryFieldTypes.EntryLink<EntrySkeletonType>>;
  };
};

// Formas simples, sem classes nem referências circulares, para poderem
// ser guardadas em cache e passadas a componentes.

export type ImagemCms = {
  id: string;
  url: string;
  alt: string;
  tipo: string;
  largura?: number;
  altura?: number;
};

export type BlocoNaus = {
  id: string;
  titulo: string | null;
  texto: Document | null;
  numero: number | null;
  imagem: ImagemCms | null;
  referencias: BlocoNaus[];
  etiquetas: string[];
};

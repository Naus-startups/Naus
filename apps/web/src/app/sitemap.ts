import type { MetadataRoute } from "next";
import { PAGINAS, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGINAS.map((pagina) => ({
    url: `${SITE_URL}${pagina === "/" ? "" : pagina}`,
    changeFrequency: "monthly",
    priority: pagina === "/" ? 1 : 0.7,
  }));
}

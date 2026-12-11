import "server-only";
import { createClient } from "contentful";
import { lerConfigContentful } from "@/lib/contentful/config";

function criarCliente() {
  const { space, accessToken, environment } = lerConfigContentful();

  return createClient({
    space,
    accessToken,
    environment,
    timeout: 10_000,
    retryLimit: 2,
    // O SDK escreve os erros na consola por defeito; aqui só se regista o essencial
    logHandler: (nivel, dados) => {
      if (nivel === "error" || nivel === "warning") console.warn(`[contentful] ${nivel}`, String(dados).slice(0, 200));
    },
  });
}

let base: ReturnType<typeof criarCliente> | undefined;

function clienteBase() {
  base ??= criarCliente();
  return base;
}

// Cliente usado pelo site: ligações para entradas não publicadas ou apagadas
// são removidas em vez de ficarem como "Link"
export function clienteContentful() {
  return clienteBase().withoutUnresolvableLinks;
}

// Cliente que mantém as ligações não resolvidas como "Link", para o diagnóstico as poder contar
export function clienteContentfulDiagnostico() {
  return clienteBase();
}

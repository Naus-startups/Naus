# Naus Digital — site

Site institucional da Naus Digital. Next.js 16 (App Router), React 19 e Tailwind CSS 4.

## Desenvolvimento

A partir da raiz do monorepo:

```bash
npm install
npm run dev:web      # só o site, em http://localhost:3000
npm run dev          # site + API
```

## Estrutura

- `src/app/` — layout, página e estilos globais (`globals.css` define cores, tipografia e botões).
- `src/components/` — uma componente por secção da página (`Hero`, `Sobre`, `Servicos`, `Produtos`, `Projetos`, `Contato`), mais `Header`, `MobileMenu` e `Footer`.

## Conteúdo por preencher antes de publicar

- `Produtos.tsx` e `Projetos.tsx` têm conteúdo provisório.
- Número de WhatsApp e email em `Contato.tsx` e `Footer.tsx`.
- Números em `Sobre.tsx` por confirmar.
- Favicon (`src/app/favicon.ico`) ainda é o do Next.js.

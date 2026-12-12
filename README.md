# Mteusbarbosa — site pessoal one line

Site pessoal com estética **one line art**: blog, portfólio e um **canvas** que transforma qualquer imagem em um desenho de uma linha só.

- **Assinatura animada**: "Mteusbarbosa" escrito em um único traço contínuo, desenhado com `stroke-dashoffset` (`src/components/Signature.tsx`).
- **Tema claro e escuro** com preferência salva no navegador.
- **Blog** em Markdown: adicione arquivos em `content/posts/*.md` com o cabeçalho:
  ```md
  ---
  title: Título do post
  date: 2026-12-12
  excerpt: Resumo curto
  tags: design, código
  ---
  ```
- **Portfólio**: edite `src/lib/projects.ts`.
- **Canvas** (`/canvas`): upload de imagem → detecção de bordas (Canny) ou traços (afinamento Zhang–Suen) → contornos → ordenação gulosa + 2-opt → um único `<path>` SVG suavizado. Baixe em SVG ou PNG. Tudo roda no navegador (`src/lib/oneline.ts`).

## Rodando localmente

```bash
npm install
npm run dev
```

Abra http://localhost:3000.

## Deploy

Pronto para a [Vercel](https://vercel.com/new): importe o repositório, sem variáveis de ambiente.

## Créditos

A assinatura foi construída a partir dos traços simples da fonte EMS Allure (derivada da Allura, SIL Open Font License), via [hersheytext](https://github.com/techninja/hersheytext) (MIT).

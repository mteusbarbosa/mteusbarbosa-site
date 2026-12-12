import type { ArtName } from "./art";

export interface Project {
  title: string;
  description: string;
  tags: string[];
  href?: string;
  repo?: string;
  art: ArtName;
  year: string;
}

// Edite esta lista com seus projetos reais.
export const projects: Project[] = [
  {
    title: "Site pessoal one line",
    description:
      "Este site: Next.js, tema claro/escuro e um canvas que converte qualquer imagem em um desenho de uma linha só, direto no navegador.",
    tags: ["Next.js", "TypeScript", "SVG", "Canvas"],
    repo: "https://github.com/mteusbarbosa/mteusbarbosa-site",
    art: "laptop",
    year: "2026",
  },
  {
    title: "Projeto exemplo",
    description: "Substitua por um projeto seu: conte o problema, o que você construiu e o resultado.",
    tags: ["Design", "Front-end"],
    art: "leaf",
    year: "2026",
  },
  {
    title: "Outro projeto",
    description: "Use este card para um case, um app, uma identidade visual ou um experimento criativo.",
    tags: ["UI", "Branding"],
    art: "cup",
    year: "2025",
  },
  {
    title: "Experimento visual",
    description: "Ilustrações, estudos de tipografia ou qualquer coisa feita com uma linha só.",
    tags: ["Ilustração", "One line"],
    art: "face",
    year: "2025",
  },
];

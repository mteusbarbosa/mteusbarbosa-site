import type { Metadata } from "next";
import LineArt from "@/components/LineArt";
import { projects } from "@/lib/projects";

export const metadata: Metadata = { title: "Portfólio" };

export default function PortfolioPage() {
  return (
    <section className="container" style={{ paddingTop: 80 }}>
      <p className="eyebrow">Trabalhos</p>
      <h1 className="title-spaced" style={{ margin: "12px 0 48px" }}>Portfólio</h1>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
        {projects.map((p, i) => (
          <article key={p.title} className="card" style={{ padding: 32, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ background: "var(--accent-soft)", borderRadius: "46% 54% 50% 50% / 55% 45% 55% 45%", display: "grid", placeItems: "center", aspectRatio: "4 / 3", marginBottom: 8 }}>
              <LineArt name={p.art} size="55%" delay={i * 0.15} />
            </div>
            <span className="eyebrow" style={{ fontSize: "0.68rem" }}>{p.year}</span>
            <h2 style={{ fontSize: "1.8rem" }}>{p.title}</h2>
            <p style={{ color: "var(--muted)", fontSize: "0.95rem", flex: 1 }}>{p.description}</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {p.tags.map((t) => (
                <span key={t} style={{ fontSize: "0.72rem", border: "1px solid var(--border)", borderRadius: 999, padding: "2px 10px", color: "var(--muted)" }}>{t}</span>
              ))}
            </div>
            {(p.href || p.repo) && (
              <div style={{ display: "flex", gap: 20, fontSize: "0.78rem", letterSpacing: "0.15em", textTransform: "uppercase", marginTop: 6 }}>
                {p.href && <a className="link-line" href={p.href} target="_blank" rel="noreferrer">Ver projeto</a>}
                {p.repo && <a className="link-line" href={p.repo} target="_blank" rel="noreferrer">Código</a>}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { getPosts, formatDate } from "@/lib/posts";

export const metadata: Metadata = { title: "Blog" };

export default function BlogPage() {
  const posts = getPosts();
  return (
    <section className="container" style={{ paddingTop: 80, maxWidth: 760 }}>
      <p className="eyebrow">Escritos</p>
      <h1 className="title-spaced" style={{ margin: "12px 0 48px" }}>Blog</h1>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {posts.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} style={{ padding: "32px 0", borderTop: "1px solid var(--border)", display: "block" }}>
            <span className="eyebrow" style={{ fontSize: "0.7rem" }}>{formatDate(p.date)}</span>
            <h2 style={{ fontSize: "2rem", margin: "6px 0 8px" }}>{p.title}</h2>
            <p style={{ color: "var(--muted)" }}>{p.excerpt}</p>
            <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
              {p.tags.map((t) => (
                <span key={t} style={{ fontSize: "0.72rem", border: "1px solid var(--border)", borderRadius: 999, padding: "2px 10px", color: "var(--muted)" }}>
                  {t}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

const socials = [
  { label: "GitHub", href: "https://github.com/mteusbarbosa" },
  { label: "Instagram", href: "https://instagram.com/mteusbarbosa" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/mteusbarbosa" },
  { label: "X", href: "https://x.com/mteusbarbosa" },
];

export default function Footer() {
  return (
    <footer style={{ borderTop: "1px solid var(--border)", marginTop: 96 }}>
      <div
        className="container"
        style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "space-between", alignItems: "center", padding: "32px 24px", fontSize: "0.8rem", color: "var(--muted)" }}
      >
        <span className="eyebrow" style={{ fontSize: "0.7rem" }}>@mteusbarbosa · one line</span>
        <nav style={{ display: "flex", gap: 20, letterSpacing: "0.12em", textTransform: "uppercase" }}>
          {socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="link-line">
              {s.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}

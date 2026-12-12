"use client";

/** Alterna entre tema claro e escuro. Os ícones trocam via CSS ([data-theme]). */
export default function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("theme", next);
  };

  return (
    <button className="theme-toggle" onClick={toggle} aria-label="Alternar tema claro/escuro" title="Alternar tema">
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        {/* sol em traço contínuo (aparece no tema escuro) */}
        <path className="icon-sun" d="M16 3 L16 6 C16 8 13 9 11 10 C8 12 8 20 11 22 C14 25 19 25 22 22 C25 19 25 13 22 10 C20 8 16 8 16 6 M26 16 L29 16 M16 26 L16 29 M3 16 L6 16 M7 7 L9 9 M23 23 L25 25 M25 7 L23 9 M9 23 L7 25" />
        {/* lua em traço contínuo (aparece no tema claro) */}
        <path className="icon-moon" d="M21 5 C14 6 10 12 11 18 C12 24 18 28 25 26 C21 28 14 28 9 24 C4 19 4 11 9 7 C12 4 17 3 21 5 C18 8 17 13 19 17 C21 21 25 23 29 22" />
      </svg>
    </button>
  );
}

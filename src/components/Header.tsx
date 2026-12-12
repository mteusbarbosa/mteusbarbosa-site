"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import styles from "./Header.module.css";

const links = [
  { href: "/", label: "Início" },
  { href: "/blog", label: "Blog" },
  { href: "/portfolio", label: "Portfólio" },
  { href: "/canvas", label: "Canvas" },
];

export default function Header() {
  const pathname = usePathname();
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.logo} aria-label="Início">
          <svg viewBox="0 0 60 30" width="46" height="23" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
            <path d="M2 26 C6 18 9 6 12 4 C14 3 13 14 14 22 C17 14 21 4 24 4 C26 4 25 16 27 24 C29 26 32 20 34 16 C36 12 40 12 40 16 C40 22 34 24 36 18 C40 10 46 4 48 6 C50 8 44 26 47 26 C50 26 54 20 58 18" />
          </svg>
        </Link>
        <nav className={styles.nav}>
          {links.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href} className="link-line" aria-current={active ? "page" : undefined}>
                {l.label}
              </Link>
            );
          })}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

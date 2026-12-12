"use client";

import { useEffect, useRef, useState } from "react";
import { art, type ArtName } from "@/lib/art";

/** Desenha a ilustração quando ela entra na tela. */
export default function LineArt({
  name,
  size = 120,
  strokeWidth = 1.1,
  duration = 2.4,
  delay = 0,
  className = "",
}: {
  name: ArtName;
  size?: number | string;
  strokeWidth?: number;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <svg
      ref={ref}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden
      className={`draw ${visible ? "is-visible" : ""} ${className}`}
      style={{ ["--draw-duration" as string]: `${duration}s`, ["--draw-delay" as string]: `${delay}s` }}
    >
      <path
        d={art[name]}
        pathLength={1}
        fill="none"
        stroke="var(--line)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

import sig from "@/lib/signature.json";

/** "Mteusbarbosa" escrito em uma única linha contínua, com animação de entrada. */
export default function Signature({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`draw is-visible ${className}`}
      viewBox={sig.viewBox}
      role="img"
      aria-label="Mteusbarbosa"
      style={{ ["--draw-duration" as string]: "4.2s", ["--draw-delay" as string]: "0.3s", width: "100%", height: "auto", overflow: "visible" }}
    >
      <title>Mteusbarbosa</title>
      <path
        d={sig.d}
        pathLength={1}
        fill="none"
        stroke="var(--line)"
        strokeWidth={13}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

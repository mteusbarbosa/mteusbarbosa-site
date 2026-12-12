"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { buildSvg, convertToOneLine, defaultOptions, type OneLineOptions, type OneLineResult } from "@/lib/oneline";
import styles from "./canvas.module.css";

type NumKey = Exclude<keyof OneLineOptions, "mode">;

const sliders: { key: NumKey; label: string; min: number; max: number; step: number; hint: string }[] = [
  { key: "detail", label: "Detalhe", min: 0, max: 100, step: 1, hint: "mais bordas" },
  { key: "blur", label: "Suavidade", min: 0, max: 4, step: 0.5, hint: "menos ruído" },
  { key: "minLength", label: "Traço mínimo", min: 2, max: 60, step: 1, hint: "ignora rabiscos" },
  { key: "simplify", label: "Simplificação", min: 0.3, max: 4, step: 0.1, hint: "curvas mais limpas" },
  { key: "resolution", label: "Resolução", min: 200, max: 800, step: 20, hint: "px no lado maior" },
];

export default function OneLineCanvas() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [opts, setOpts] = useState<OneLineOptions>(defaultOptions);
  const [result, setResult] = useState<OneLineResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [stroke, setStroke] = useState(1.1);
  const [animKey, setAnimKey] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const optsRef = useRef(opts);
  useEffect(() => { optsRef.current = opts; }, [opts]);

  // reprocessa quando a imagem ou os parâmetros mudam (com debounce)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const process = useCallback((img: HTMLImageElement, o: OneLineOptions) => {
    setBusy(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setResult(convertToOneLine(img, o));
      setAnimKey((k) => k + 1);
      setBusy(false);
    }, 180);
  }, []);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const loadFile = useCallback((file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setImage(img);
      process(img, optsRef.current);
    };
    img.src = url;
  }, [process]);

  const updateOpt = <K extends keyof OneLineOptions>(key: K, value: OneLineOptions[K]) => {
    const next = { ...opts, [key]: value };
    setOpts(next);
    if (image) process(image, next);
  };

  const ink = () => getComputedStyle(document.documentElement).getPropertyValue("--line").trim() || "#161616";
  const bg = () => getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#f4efe9";

  const download = (blob: Blob, name: string) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const downloadSvg = () => {
    if (!result) return;
    download(new Blob([buildSvg(result, ink(), null, stroke)], { type: "image/svg+xml" }), "one-line.svg");
  };

  const downloadPng = () => {
    if (!result) return;
    const svg = buildSvg(result, ink(), bg(), stroke);
    const img = new Image();
    img.onload = () => {
      const scale = 3;
      const c = document.createElement("canvas");
      c.width = result.width * scale;
      c.height = result.height * scale;
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => b && download(b, "one-line.png"), "image/png");
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };

  const duration = result ? Math.min(14, Math.max(3, result.points.length / 260)) : 4;

  return (
    <div className={styles.wrap}>
      <aside className={styles.panel}>
        <div
          className={`${styles.drop} ${drag ? styles.dragging : ""}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); loadFile(e.dataTransfer.files[0]); }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        >
          <svg viewBox="0 0 60 40" width="64" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
            <path d="M6 34 L54 34 L54 6 L6 6 L6 34 L20 20 L28 28 L36 18 L54 34 M40 12 C44 10 46 14 44 16 C42 18 38 16 40 12" />
          </svg>
          <span>{image ? "Trocar imagem" : "Clique ou arraste uma imagem"}</span>
          <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => loadFile(e.target.files?.[0])} />
        </div>

        <div className={styles.modes} role="radiogroup" aria-label="Tipo de imagem">
          {([
            ["photo", "Foto", "contornos"],
            ["sketch", "Desenho", "traços escuros"],
          ] as const).map(([m, label, hint]) => (
            <button
              key={m}
              role="radio"
              aria-checked={opts.mode === m}
              className={opts.mode === m ? styles.modeOn : ""}
              onClick={() => updateOpt("mode", m)}
            >
              {label}
              <em>{hint}</em>
            </button>
          ))}
        </div>

        {sliders.map((s) => (
          <label key={s.key} className={styles.slider}>
            <span>
              {s.label} <em>{s.hint}</em>
              <b>{opts[s.key]}</b>
            </span>
            <input
              type="range"
              min={s.min}
              max={s.max}
              step={s.step}
              value={opts[s.key]}
              onChange={(e) => updateOpt(s.key, Number(e.target.value))}
            />
          </label>
        ))}

        <label className={styles.slider}>
          <span>
            Espessura <em>do traço</em>
            <b>{stroke}</b>
          </span>
          <input type="range" min={0.4} max={4} step={0.1} value={stroke} onChange={(e) => setStroke(Number(e.target.value))} />
        </label>

        <div className={styles.actions}>
          <button className="btn" onClick={() => setAnimKey((k) => k + 1)} disabled={!result}>Redesenhar</button>
          <button className="btn" onClick={() => setShowOriginal((v) => !v)} disabled={!image}>
            {showOriginal ? "Ocultar original" : "Comparar"}
          </button>
          <button className="btn" onClick={downloadSvg} disabled={!result}>Baixar SVG</button>
          <button className="btn" onClick={downloadPng} disabled={!result}>Baixar PNG</button>
        </div>
        {result && (
          <p className={styles.meta}>
            {result.contours} contornos ligados em 1 linha · {result.points.length.toLocaleString("pt-BR")} pontos
          </p>
        )}
      </aside>

      <div className={styles.stage}>
        {!result && !busy && (
          <div className={styles.empty}>
            <svg viewBox="0 0 100 100" width="140" fill="none" stroke="var(--line)" strokeWidth="1" strokeLinecap="round" className="draw is-visible">
              <path pathLength={1} d="M20 80 C30 40 40 20 50 20 C62 20 58 50 46 52 C34 54 36 30 60 30 C80 30 84 60 70 70 C56 80 40 70 50 60 C58 52 76 62 82 80" />
            </svg>
            <p>Seu desenho aparece aqui.</p>
          </div>
        )}
        {busy && <div className={styles.busy}>traçando…</div>}
        {result && (
          <div className={styles.result} style={{ aspectRatio: `${result.width} / ${result.height}` }}>
            {showOriginal && image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image.src} alt="Imagem original" className={styles.original} />
            )}
            <svg
              key={animKey}
              viewBox={`0 0 ${result.width} ${result.height}`}
              className="draw is-visible"
              style={{ ["--draw-duration" as string]: `${duration}s`, width: "100%", height: "100%", position: "relative" }}
            >
              <path d={result.d} pathLength={1} fill="none" stroke="var(--line)" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}

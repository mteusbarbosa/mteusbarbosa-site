/**
 * Converte uma imagem em um desenho de uma linha só (one line art).
 *
 * Pipeline:
 *  1. Escala de cinza + desfoque gaussiano
 *  2. Detecção de bordas (Canny simplificado: Sobel + supressão de não-máximos + histerese)
 *  3. Extração de cadeias de pixels de borda (contornos)
 *  4. Ordenação gulosa das cadeias pelo vizinho mais próximo (com inversão)
 *  5. Simplificação (Ramer–Douglas–Peucker) e suavização (Catmull-Rom → Bézier)
 *
 * Tudo roda no navegador; nenhuma imagem sai do dispositivo do usuário.
 */

export type Point = [number, number];

export type Mode = "photo" | "sketch";

export interface OneLineOptions {
  /** photo: bordas (Canny). sketch: traços escuros afinados (para desenhos/logos). */
  mode: Mode;
  /** 0–100: quanto maior, mais detalhes (limiares de borda mais baixos). */
  detail: number;
  /** Raio do desfoque antes da detecção de bordas (1–4). */
  blur: number;
  /** Descarta contornos menores que isso (em px da imagem processada). */
  minLength: number;
  /** Tolerância da simplificação RDP (px). */
  simplify: number;
  /** Lado maior da imagem processada (px). */
  resolution: number;
}

export const defaultOptions: OneLineOptions = {
  mode: "photo",
  detail: 65,
  blur: 2,
  minLength: 18,
  simplify: 1,
  resolution: 420,
};

export interface OneLineResult {
  width: number;
  height: number;
  points: Point[];
  d: string;
  contours: number;
}

export function imageToGray(img: CanvasImageSource & { width: number; height: number }, resolution: number) {
  const scale = Math.min(1, resolution / Math.max(img.width, img.height));
  const w = Math.max(8, Math.round(img.width * scale));
  const h = Math.max(8, Math.round(img.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);
  const gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    gray[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  }
  return { gray, w, h };
}

function gaussianBlur(src: Float32Array, w: number, h: number, sigma: number) {
  if (sigma <= 0) return src;
  const r = Math.ceil(sigma * 2.5);
  const kernel: number[] = [];
  let sum = 0;
  for (let i = -r; i <= r; i++) {
    const v = Math.exp(-(i * i) / (2 * sigma * sigma));
    kernel.push(v);
    sum += v;
  }
  for (let i = 0; i < kernel.length; i++) kernel[i] /= sum;
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let k = -r; k <= r; k++) {
        const xx = Math.min(w - 1, Math.max(0, x + k));
        acc += src[y * w + xx] * kernel[k + r];
      }
      tmp[y * w + x] = acc;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let k = -r; k <= r; k++) {
        const yy = Math.min(h - 1, Math.max(0, y + k));
        acc += tmp[yy * w + x] * kernel[k + r];
      }
      out[y * w + x] = acc;
    }
  return out;
}

function canny(gray: Float32Array, w: number, h: number, detail: number) {
  const mag = new Float32Array(w * h);
  const dir = new Uint8Array(w * h);
  let maxMag = 0;
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx =
        -gray[i - w - 1] - 2 * gray[i - 1] - gray[i + w - 1] + gray[i - w + 1] + 2 * gray[i + 1] + gray[i + w + 1];
      const gy =
        -gray[i - w - 1] - 2 * gray[i - w] - gray[i - w + 1] + gray[i + w - 1] + 2 * gray[i + w] + gray[i + w + 1];
      const m = Math.hypot(gx, gy);
      mag[i] = m;
      if (m > maxMag) maxMag = m;
      let a = (Math.atan2(gy, gx) * 180) / Math.PI;
      if (a < 0) a += 180;
      dir[i] = a < 22.5 || a >= 157.5 ? 0 : a < 67.5 ? 1 : a < 112.5 ? 2 : 3;
    }
  // supressão de não-máximos
  const nms = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const m = mag[i];
      let a = 0,
        b = 0;
      switch (dir[i]) {
        case 0: a = mag[i - 1]; b = mag[i + 1]; break;
        case 1: a = mag[i - w + 1]; b = mag[i + w - 1]; break;
        case 2: a = mag[i - w]; b = mag[i + w]; break;
        default: a = mag[i - w - 1]; b = mag[i + w + 1];
      }
      if (m >= a && m >= b) nms[i] = m;
    }
  // histerese
  const t = 1 - Math.min(100, Math.max(0, detail)) / 100; // 0..1
  const high = maxMag * (0.03 + t * 0.3);
  const low = high * 0.45;
  const edges = new Uint8Array(w * h);
  const stack: number[] = [];
  for (let i = 0; i < w * h; i++)
    if (nms[i] >= high && !edges[i]) {
      edges[i] = 1;
      stack.push(i);
      while (stack.length) {
        const j = stack.pop()!;
        const jx = j % w,
          jy = (j / w) | 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const nx = jx + dx,
              ny = jy + dy;
            if (nx < 1 || ny < 1 || nx >= w - 1 || ny >= h - 1) continue;
            const k = ny * w + nx;
            if (!edges[k] && nms[k] >= low) {
              edges[k] = 1;
              stack.push(k);
            }
          }
      }
    }
  return edges;
}

/** Pixels escuros → máscara binária, afinada para 1px (Zhang–Suen). */
function sketchLines(gray: Float32Array, w: number, h: number, detail: number) {
  // limiar adaptativo: compara com a média local (bom para fundos irregulares)
  const r = 12;
  const integral = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++) {
      row += gray[y * w + x];
      integral[(y + 1) * (w + 1) + x + 1] = integral[y * (w + 1) + x + 1] + row;
    }
  }
  const offset = 2 + (1 - detail / 100) * 22;
  const img = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1);
      const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
      const sum = integral[y1 * (w + 1) + x1] - integral[y0 * (w + 1) + x1] - integral[y1 * (w + 1) + x0] + integral[y0 * (w + 1) + x0];
      const mean = sum / ((x1 - x0) * (y1 - y0));
      if (gray[y * w + x] < mean - offset) img[y * w + x] = 1;
    }
  // Zhang–Suen
  let changed = true;
  const del: number[] = [];
  while (changed) {
    changed = false;
    for (const step of [0, 1]) {
      del.length = 0;
      for (let y = 1; y < h - 1; y++)
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          if (!img[i]) continue;
          const p2 = img[i - w], p3 = img[i - w + 1], p4 = img[i + 1], p5 = img[i + w + 1];
          const p6 = img[i + w], p7 = img[i + w - 1], p8 = img[i - 1], p9 = img[i - w - 1];
          const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (B < 2 || B > 6) continue;
          const seq = [p2, p3, p4, p5, p6, p7, p8, p9, p2];
          let A = 0;
          for (let k = 0; k < 8; k++) if (!seq[k] && seq[k + 1]) A++;
          if (A !== 1) continue;
          if (step === 0 ? p2 * p4 * p6 || p4 * p6 * p8 : p2 * p4 * p8 || p2 * p6 * p8) continue;
          del.push(i);
        }
      if (del.length) changed = true;
      for (const i of del) img[i] = 0;
    }
  }
  return img;
}

const NEIGHBORS: Point[] = [
  [1, 0], [0, 1], [-1, 0], [0, -1],
  [1, 1], [-1, 1], [-1, -1], [1, -1],
];

/** Percorre os pixels de borda formando cadeias contínuas. */
function extractChains(edges: Uint8Array, w: number, h: number, minLength: number): Point[][] {
  const visited = new Uint8Array(w * h);
  const degree = (x: number, y: number) => {
    let n = 0;
    for (const [dx, dy] of NEIGHBORS) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < w && ny < h && edges[ny * w + nx]) n++;
    }
    return n;
  };
  const walk = (sx: number, sy: number): Point[] => {
    const chain: Point[] = [[sx, sy]];
    visited[sy * w + sx] = 1;
    let x = sx, y = sy;
    let pdx = 0, pdy = 0;
    for (;;) {
      let best = -1, bx = 0, by = 0, bestScore = -Infinity;
      for (const [dx, dy] of NEIGHBORS) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const k = ny * w + nx;
        if (edges[k] && !visited[k]) {
          // prefere seguir na mesma direção (traços mais longos e suaves)
          const score = (dx * pdx + dy * pdy) / Math.hypot(dx, dy) - (dx && dy ? 0.05 : 0);
          if (score > bestScore) { bestScore = score; best = k; bx = nx; by = ny; }
        }
      }
      if (best < 0) break;
      visited[best] = 1;
      chain.push([bx, by]);
      pdx = bx - x; pdy = by - y;
      x = bx; y = by;
    }
    return chain;
  };
  const chains: Point[][] = [];
  // começa pelas pontas (grau 1) para obter cadeias mais longas
  for (const pass of [0, 1])
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (!edges[i] || visited[i]) continue;
        if (pass === 0 && degree(x, y) !== 1) continue;
        const c = walk(x, y);
        if (c.length >= minLength) chains.push(c);
      }
  return chains;
}

function rdp(points: Point[], eps: number): Point[] {
  if (points.length < 3) return points;
  const [ax, ay] = points[0];
  const [bx, by] = points[points.length - 1];
  const dx = bx - ax, dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  let maxD = 0, idx = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i];
    const d = Math.abs(dy * px - dx * py + bx * ay - by * ax) / len;
    if (d > maxD) { maxD = d; idx = i; }
  }
  if (maxD > eps) {
    const l = rdp(points.slice(0, idx + 1), eps);
    const r = rdp(points.slice(idx), eps);
    return l.slice(0, -1).concat(r);
  }
  return [points[0], points[points.length - 1]];
}

/** Liga as cadeias numa única linha, sempre indo para a ponta mais próxima. */
function linkChains(chains: Point[][]): Point[] {
  if (!chains.length) return [];
  const remaining = chains.slice().sort((a, b) => b.length - a.length);
  // começa pela cadeia mais à esquerda/topo para um traço natural
  let startIdx = 0, best = Infinity;
  remaining.forEach((c, i) => {
    const s = c[0][0] + c[0][1];
    if (s < best) { best = s; startIdx = i; }
  });
  const order: Point[][] = [remaining.splice(startIdx, 1)[0]];
  while (remaining.length) {
    const last = order[order.length - 1];
    const [lx, ly] = last[last.length - 1];
    let bi = 0, bd = Infinity, rev = false;
    for (let i = 0; i < remaining.length; i++) {
      const c = remaining[i];
      const a = c[0], b = c[c.length - 1];
      const da = (a[0] - lx) ** 2 + (a[1] - ly) ** 2;
      const db = (b[0] - lx) ** 2 + (b[1] - ly) ** 2;
      if (da < bd) { bd = da; bi = i; rev = false; }
      if (db < bd) { bd = db; bi = i; rev = true; }
    }
    const next = remaining.splice(bi, 1)[0];
    order.push(rev ? next.reverse() : next);
  }
  twoOpt(order);
  return order.flat();
}

/** Melhora a ordem dos contornos (2-opt) para encurtar as ligações entre eles. */
function twoOpt(order: Point[][]) {
  const n = order.length;
  if (n < 4) return;
  const d = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const start = (c: Point[]) => c[0];
  const end = (c: Point[]) => c[c.length - 1];
  const deadline = performance.now() + 400;
  let improved = true;
  while (improved && performance.now() < deadline) {
    improved = false;
    for (let i = 1; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = end(order[i - 1]);
        const before = d(a, start(order[i])) + (j + 1 < n ? d(end(order[j]), start(order[j + 1])) : 0);
        const after = d(a, end(order[j])) + (j + 1 < n ? d(start(order[i]), start(order[j + 1])) : 0);
        if (after < before - 0.01) {
          // inverte o trecho i..j (ordem e sentido de cada contorno)
          const seg = order.slice(i, j + 1).reverse().map((c) => c.slice().reverse());
          order.splice(i, seg.length, ...seg);
          improved = true;
        }
      }
    }
  }
}

export function pointsToSmoothPath(p: Point[], tension = 1): string {
  if (!p.length) return "";
  const f = (n: number) => Math.round(n * 10) / 10;
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] ?? p2;
    const k = tension / 6;
    d += `C${f(p1[0] + (p2[0] - p0[0]) * k)} ${f(p1[1] + (p2[1] - p0[1]) * k)} ${f(
      p2[0] - (p3[0] - p1[0]) * k,
    )} ${f(p2[1] - (p3[1] - p1[1]) * k)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

export function convertToOneLine(
  img: CanvasImageSource & { width: number; height: number },
  opts: OneLineOptions = defaultOptions,
): OneLineResult {
  const { gray, w, h } = imageToGray(img, opts.resolution);
  const blurred = gaussianBlur(gray, w, h, opts.mode === "sketch" ? Math.min(opts.blur, 1) : opts.blur);
  const edges = opts.mode === "sketch" ? sketchLines(blurred, w, h, opts.detail) : canny(blurred, w, h, opts.detail);
  const chains = extractChains(edges, w, h, opts.minLength).map((c) => rdp(c, opts.simplify));
  const points = linkChains(chains);
  return { width: w, height: h, points, d: pointsToSmoothPath(points), contours: chains.length };
}

export function buildSvg(r: OneLineResult, stroke: string, background: string | null, strokeWidth = 1.2) {
  const bg = background ? `<rect width="100%" height="100%" fill="${background}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r.width} ${r.height}" width="${r.width * 2}" height="${
    r.height * 2
  }">${bg}<path d="${r.d}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

import type { Metadata } from "next";
import OneLineCanvas from "./OneLineCanvas";

export const metadata: Metadata = {
  title: "Canvas",
  description: "Envie uma imagem e transforme em um desenho de uma linha só.",
};

export default function CanvasPage() {
  return (
    <section className="container" style={{ paddingTop: 80 }}>
      <p className="eyebrow">Canvas</p>
      <h1 className="title-spaced" style={{ margin: "12px 0 12px" }}>Imagem → uma linha</h1>
      <p style={{ color: "var(--muted)", maxWidth: 560, marginBottom: 40 }}>
        Envie uma foto ou ilustração. O código encontra as bordas e liga tudo num único traço contínuo. Tudo acontece no seu
        navegador: a imagem não é enviada para nenhum servidor.
      </p>
      <OneLineCanvas />
    </section>
  );
}

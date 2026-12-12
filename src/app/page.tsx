import Link from "next/link";
import Signature from "@/components/Signature";
import LineArt from "@/components/LineArt";
import { getPosts, formatDate } from "@/lib/posts";
import { projects } from "@/lib/projects";
import styles from "./home.module.css";

export default function Home() {
  const posts = getPosts().slice(0, 3);
  return (
    <>
      <section className={`container ${styles.hero}`}>
        <p className={`eyebrow ${styles.fadeIn}`} style={{ animationDelay: "0.1s" }}>
          Design · Código · Uma linha só
        </p>
        <h1 className={styles.signature}>
          <Signature />
        </h1>
        <p className={`${styles.lead} ${styles.fadeIn}`} style={{ animationDelay: "3.6s" }}>
          Oi, eu sou o Mateus, mas na internet sou <strong>@mteusbarbosa</strong>. Aqui eu escrevo, mostro o que construo e
          brinco com desenhos feitos de um traço contínuo.
        </p>
        <div className={styles.fadeIn} style={{ animationDelay: "3.9s", display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
          <Link href="/portfolio" className="btn">Ver portfólio</Link>
          <Link href="/canvas" className="btn">Criar one line</Link>
        </div>
      </section>

      <section className={`container ${styles.strip}`}>
        <LineArt name="cup" size={110} />
        <LineArt name="laptop" size={110} delay={0.3} />
        <LineArt name="leaf" size={110} delay={0.6} />
        <LineArt name="face" size={110} delay={0.9} />
      </section>

      <section className="container" style={{ marginTop: 96 }}>
        <div className={styles.sectionHead}>
          <h2 className="title-spaced">Blog</h2>
          <Link href="/blog" className="link-line eyebrow">Todos os posts</Link>
        </div>
        <div className={styles.posts}>
          {posts.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className={`card ${styles.post}`}>
              <span className="eyebrow" style={{ fontSize: "0.68rem" }}>{formatDate(p.date)}</span>
              <h3>{p.title}</h3>
              <p>{p.excerpt}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="container" style={{ marginTop: 96 }}>
        <div className={styles.sectionHead}>
          <h2 className="title-spaced">Portfólio</h2>
          <Link href="/portfolio" className="link-line eyebrow">Ver tudo</Link>
        </div>
        <div className={styles.projects}>
          {projects.slice(0, 2).map((p) => (
            <Link key={p.title} href="/portfolio" className={`card ${styles.project}`}>
              <LineArt name={p.art} size={90} />
              <div>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className={`container ${styles.cta}`}>
        <p className="eyebrow">Canvas</p>
        <h2 className="title-spaced">Sua foto em uma linha</h2>
        <p>Envie uma imagem e veja ela virar um desenho contínuo, traçado na hora.</p>
        <Link href="/canvas" className="btn">Experimentar</Link>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, getPosts, formatDate } from "@/lib/posts";
import styles from "./post.module.css";

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getPost(slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

export default async function PostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) notFound();
  return (
    <article className="container" style={{ paddingTop: 80, maxWidth: 720 }}>
      <Link href="/blog" className="eyebrow link-line">← Blog</Link>
      <h1 style={{ fontSize: "clamp(2.2rem, 5vw, 3.4rem)", margin: "24px 0 12px" }}>{post.title}</h1>
      <p className="eyebrow" style={{ fontSize: "0.72rem", marginBottom: 48 }}>{formatDate(post.date)}</p>
      <div className={styles.prose} dangerouslySetInnerHTML={{ __html: post.html }} />
    </article>
  );
}

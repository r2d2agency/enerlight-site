import { notFound } from "next/navigation";
import { Action, Kicker } from "../../../components/ui";
import { JsonLd, pageMeta, siteUrl } from "../../../lib/seo";
import { getArticle } from "../../../lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  return article ? pageMeta({ title: `${article.title} | Enerlight`, description: article.description, path: `/artigos/${slug}`, type: "article" }) : {};
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const articleData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    inLanguage: "pt-BR",
    mainEntityOfPage: `${siteUrl}/artigos/${slug}`,
    image: `${siteUrl}/og/enerlight.jpg`,
    author: { "@id": `${siteUrl}/#empresa` },
    publisher: { "@id": `${siteUrl}/#empresa` },
    citation: article.source?.href
  };

  return <main className="wrap inner-page technical-article">
    <JsonLd data={articleData} />
    <Action href="/#artigos" variant="dark" arrow={false}>Voltar aos artigos</Action>
    <article>
      <Kicker>{article.label}</Kicker><h1>{article.title}</h1>
      {article.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      {article.source?.label && <a className="article-source" href={article.source.href}>{article.source.label}</a>}
    </article>
    <Action href="/contato?assunto=projeto">Fale com a equipe técnica</Action>
  </main>;
}

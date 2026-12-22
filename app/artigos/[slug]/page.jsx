import { notFound } from "next/navigation";
import Header from "../../../components/sections/Header";
import { Action, Kicker } from "../../../components/ui";
import { JsonLd, pageMeta, siteUrl } from "../../../lib/seo";
import { getArticle, getArticleContext, getSegments } from "../../../lib/content";

export const dynamic = "force-dynamic";

function youtubeId(url) {
  return url?.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  return article ? pageMeta({ title: `${article.title} | Enerlight`, description: article.description, path: `/artigos/${slug}`, type: "article" }) : {};
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  const [{ related, products }, segments] = await Promise.all([getArticleContext(article), getSegments()]);
  const published = article.publishedAt ? new Date(article.publishedAt) : null;
  const date = published ? published.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" }) : null;
  const photos = [article.cover, ...(article.images?.map((i) => i.url) || [])].filter(Boolean);

  const articleData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    ...(published ? { datePublished: published.toISOString() } : {}),
    inLanguage: "pt-BR",
    mainEntityOfPage: `${siteUrl}/artigos/${slug}`,
    image: photos[0] ? (photos[0].startsWith("/uploads") ? siteUrl + photos[0] : `${siteUrl}${photos[0]}`) : `${siteUrl}/og/enerlight.jpg`,
    author: { "@id": `${siteUrl}/#empresa` },
    publisher: { "@id": `${siteUrl}/#empresa` },
    citation: article.source?.href
  };

  return <>
    <Header homePath="/" segmentList={segments} />
    <main className="wrap inner-page technical-article top-gradient" id="inicio">
      <JsonLd data={articleData} />
      <Action href="/#artigos" variant="dark" arrow={false}>Voltar aos artigos</Action>
      <article>
        <Kicker>{article.label}</Kicker>
        <h1>{article.title}</h1>
        {date && <p className="article-date"><time dateTime={published.toISOString()}>{date}</time></p>}
        {photos[0] && <img className="article-cover" src={photos[0]} alt={article.title} />}
        {article.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}

        {photos.length > 1 && <div className="article-gallery">{photos.slice(1).map((url) => <img key={url} src={url} alt="" loading="lazy" />)}</div>}

        {article.videos?.length > 0 && <div className="article-videos">
          {article.videos.filter((v) => youtubeId(v.url)).map((video) => <figure key={video.id}>
            <div className="article-video"><iframe src={`https://www.youtube-nocookie.com/embed/${youtubeId(video.url)}`} title={video.title || article.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" /></div>
            {video.title && <figcaption>{video.title}</figcaption>}
          </figure>)}
        </div>}

        {article.source?.label && <a className="article-source" href={article.source.href}>{article.source.label}</a>}
      </article>

      {products.length > 0 && <section className="article-related" aria-labelledby="related-products">
        <h2 id="related-products">Produtos relacionados</h2>
        <div className="product-grid">{products.map((p) => <article className="featured-product interactive-card" key={p.slug}>
          <div className="featured-product-media"><img src={p.image || `/images/produtos/${p.slug}.webp`} alt={`Luminária Enerlight ${p.name}`} width="360" height="210" loading="lazy" /></div>
          <div className="featured-product-copy"><p className="article-label">{p.category}</p><h3>{p.name}</h3><p>{p.description}</p>
          <Action href="/produtos" variant="dark">Ver no catálogo</Action></div>
        </article>)}</div>
      </section>}

      {related.length > 0 && <section className="article-related" aria-labelledby="related-articles">
        <h2 id="related-articles">Artigos relacionados</h2>
        <div className="article-grid">{related.map((a) => <article className="article-card interactive-card" key={a.slug}>
          <p className="article-label">{a.label}</p><h3>{a.title}</h3><p>{a.description}</p>
          <Action href={`/artigos/${a.slug}`} variant="dark">Ler artigo</Action>
        </article>)}</div>
      </section>}

      <Action href="/contato?assunto=projeto">Fale com a equipe técnica</Action>
    </main>
  </>;
}

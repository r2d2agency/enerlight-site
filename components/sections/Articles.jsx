import { Action, Kicker } from "../ui";
import { getArticles } from "../../lib/content";

// Vitrine na home: últimos artigos, sem filtros. O blog completo fica em /blog.
export default async function Articles() {
  const articles = (await getArticles()).slice(0, 3);
  return <section id="artigos" className="articles" aria-labelledby="articles-title">
    <div className="wrap">
      <div className="section-copy"><Kicker>Conhecimento técnico</Kicker><h2 id="articles-title">Iluminação na prática.</h2></div>
      <div className="article-grid">{articles.map(({ slug, label, title, description }) => <article className="article-card interactive-card" key={slug}>
        <p className="article-label">{label}</p><h3>{title}</h3><p>{description}</p>
        <Action href={`/artigos/${slug}`} variant="dark">Ler artigo</Action>
      </article>)}</div>
      <div className="products-more"><Action href="/blog" variant="dark">Ver todos os artigos</Action></div>
    </div>
  </section>;
}

import { Kicker } from "../ui";
import { getArticles } from "../../lib/content";
import ArticleFilter from "./ArticleFilter";

export default async function Articles() {
  const articles = await getArticles();
  return <section id="artigos" className="articles" aria-labelledby="articles-title">
    <div className="wrap">
      <div className="section-copy"><Kicker>Conhecimento técnico</Kicker><h2 id="articles-title">Iluminação na prática.</h2></div>
      <ArticleFilter articles={articles.map(({ slug, label, title, description, publishedAt }) => ({ slug, label, title, description, publishedAt }))} />
    </div>
  </section>;
}

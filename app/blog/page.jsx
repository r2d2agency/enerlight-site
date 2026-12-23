import Header from "../../components/sections/Header";
import Contact from "../../components/sections/Contact";
import ArticleFilter from "../../components/sections/ArticleFilter";
import { getArticles, getSegments } from "../../lib/content";
import { Kicker } from "../../components/ui";
import { pageMeta } from "../../lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Blog | Conhecimento técnico em iluminação LED · Enerlight",
  description: "Artigos sobre IRC, grau de proteção IP, garantia de luminárias, projetos luminotécnicos e eficiência em iluminação LED.",
  path: "/blog"
});

export default async function BlogPage() {
  const [articles, segments] = await Promise.all([getArticles(), getSegments()]);
  const items = articles.map(({ slug, label, title, description, publishedAt, cover, categories }) => ({ slug, label, title, description, publishedAt, cover, categories }));
  return <>
    <Header homePath="/" segmentList={segments} />
    <main className="wrap inner-page blog-page top-gradient" id="inicio">
      <Kicker>Blog</Kicker>
      <h1>Conhecimento técnico.</h1>
      <p>Tudo o que publicamos sobre iluminação LED: como especificar, comparar e cuidar das luminárias.</p>
      <ArticleFilter articles={items} featured />
    </main>
    <Contact />
  </>;
}

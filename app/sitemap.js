import { siteUrl } from "../lib/seo";
import { getArticles } from "../lib/content";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const articles = await getArticles();
  const pages = [
    ["/", 1, "weekly"],
    ["/produtos", 0.9, "weekly"],
    ["/blog", 0.8, "weekly"],
    ["/segmentos/petro", 0.9, "monthly"],
    ["/contato", 0.8, "yearly"],
    ["/universidade", 0.5, "monthly"],
    ["/conteudo", 0.4, "monthly"],
    ...articles.map(({ slug }) => [`/artigos/${slug}`, 0.6, "yearly"])
  ];
  return pages.map(([path, priority, changeFrequency]) => ({ url: `${siteUrl}${path}`, lastModified: new Date(), changeFrequency, priority }));
}

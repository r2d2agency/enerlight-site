import { prisma } from "./db";
import { articles as fallbackArticles } from "../components/articles";

// Conteúdo público. Lê do banco; se o banco não estiver configurado ou vazio,
// cai no conteúdo estático atual para o site nunca quebrar.
const fallbackSegments = [
  ["postos", "Postos de Combustíveis", "Iluminação para pistas de abastecimento, marquises e lojas de conveniência."],
  ["industrias", "Indústrias", "Projetos para galpões, áreas produtivas, centros de distribuição e pátios."],
  ["supermercados", "Supermercados", "Iluminação para corredores, áreas de venda e estoques."],
  ["publica", "Iluminação Pública", "Soluções para vias, praças e espaços públicos."],
  ["concessionarias", "Concessionárias", "Iluminação para showrooms, oficinas e áreas externas."]
].map(([slug, title, description], order) => ({ slug, title, description, order, photo: `${slug}.webp`, href: slug === "postos" ? "/segmentos/petro" : null }));

const fallbackProducts = [
  { slug: "petro-e100", name: "Petro E100", category: "Linha Petro", description: "Luminária para forro de postos e lojas de conveniência.", pdf: "petro", pdfPage: 3, order: 0 },
  { slug: "proj-e100", name: "Proj E100", category: "Linha Projetores", description: "Projetor LED para aplicações esportivas e áreas comuns.", pdf: "projetores", pdfPage: 3, order: 1 },
  { slug: "lpv-st60", name: "LPV ST60", category: "Linha Pública", description: "Luminária LED para projetos de iluminação viária.", pdf: "publica", pdfPage: 3, order: 2 }
];

const fallbackCatalogs = [
  { slug: "petro", title: "Modulares Petro" },
  { slug: "projetores", title: "Projetores" },
  { slug: "industriais", title: "Modulares Industriais" },
  { slug: "publica", title: "Iluminação Pública" },
  { slug: "comerciais", title: "Iluminação Comercial" }
].map((item, order) => ({ ...item, order }));

const fallbackProjects = [
  { slug: "maracana", name: "Maracanã", category: "Iluminação esportiva", photo: "obras/maracana.webp", text: "Projetores LED para a iluminação esportiva do estádio." },
  { slug: "rio-preto", name: "São José do Rio Preto", category: "Iluminação pública", photo: "obras/rio-preto.webp", text: "Iluminação da alça Jordão Reis e aplicação ornamental na Represa Municipal." },
  { slug: "atacado", name: "Grandes redes de atacado", category: "Iluminação comercial", photo: "supermercados.webp", text: "Soluções para corredores, áreas de exposição e espaços operacionais.", illustrative: true },
  { slug: "postos", name: "Posto Chiesa JK", category: "Postos de combustíveis", photo: "obras/posto-chiesa.webp", text: "Iluminação do posto e da loja de conveniência." }
].map((item, order) => ({ ...item, order }));

async function safely(query, fallback) {
  try {
    const rows = await query();
    return rows.length ? rows : fallback;
  } catch {
    return fallback;
  }
}

export function getProducts() {
  return safely(() => prisma.product.findMany({
    where: { published: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: { images: { orderBy: { order: "asc" } }, videos: { orderBy: { order: "asc" } }, specs: { orderBy: { order: "asc" } }, categories: true }
  }), fallbackProducts);
}

export function getCategories() {
  return safely(() => prisma.category.findMany({ orderBy: [{ order: "asc" }, { name: "asc" }] }), []);
}

export function getCatalogs() {
  return safely(() => prisma.catalog.findMany({ where: { published: true }, orderBy: [{ order: "asc" }, { createdAt: "asc" }] }), fallbackCatalogs);
}

export function getProjects() {
  return safely(() => prisma.project.findMany({ where: { published: true }, orderBy: [{ order: "asc" }, { createdAt: "asc" }] }), fallbackProjects);
}

export function getSegments() {
  return safely(() => prisma.segment.findMany({ where: { published: true }, orderBy: [{ order: "asc" }, { createdAt: "asc" }] }), fallbackSegments);
}

export async function getArticles() {
  const rows = await safely(() => prisma.article.findMany({
    where: { published: true },
    orderBy: [{ publishedAt: "desc" }, { order: "asc" }],
    include: { images: { orderBy: { order: "asc" } }, videos: { orderBy: { order: "asc" } }, categories: true }
  }), []);
  if (rows.length) {
    return rows.map((row) => ({
      ...row,
      source: { label: row.sourceLabel || "", href: row.sourceHref || "#" }
    }));
  }
  return fallbackArticles;
}

export async function getArticle(slug) {
  return (await getArticles()).find((item) => item.slug === slug);
}

// Artigos relacionados (mesma categoria, mais recentes primeiro) e produtos
// das categorias do artigo.
export async function getArticleContext(article) {
  const articles = await getArticles();
  const categoryIds = new Set(article.categories?.map((c) => c.id) || []);
  const related = articles
    .filter((a) => a.slug !== article.slug && (a.categories || []).some((c) => categoryIds.has(c.id)))
    .slice(0, 3);
  const products = (await getProducts()).filter((p) => (p.categories || []).some((c) => categoryIds.has(c.id))).slice(0, 4);
  return { related: related.length ? related : articles.filter((a) => a.slug !== article.slug).slice(0, 3), products };
}

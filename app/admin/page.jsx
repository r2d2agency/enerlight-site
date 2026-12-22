import Link from "next/link";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { prisma } from "../../lib/db";
import { getCurrentUser } from "../../lib/auth";

export const dynamic = "force-dynamic";

async function uploadedFiles() {
  const dir = path.join(process.cwd(), "uploads");
  try {
    const names = await readdir(dir);
    const stats = await Promise.all(names.map(async (name) => ({ name, size: (await stat(path.join(dir, name))).size })));
    return stats.sort((a, b) => b.size - a.size);
  } catch {
    return null;
  }
}

const shortcuts = [
  ["/admin/conteudo/produtos", "Cadastrar produto", "Catálogo, fotos, vídeos e dados técnicos."],
  ["/admin/conteudo/artigos", "Escrever artigo", "Texto, capa, mídia e categorias."],
  ["/admin/conteudo/categorias", "Organizar categorias", "Categorias e subcategorias dos filtros."],
  ["/admin/conteudo/catalogos", "Enviar catálogo", "PDFs das linhas de luminárias."]
];

export default async function AdminHome() {
  const user = await getCurrentUser();
  const [users, products, catalogs, projects, segments, articles, categories] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
    prisma.catalog.count(),
    prisma.project.count(),
    prisma.segment.count(),
    prisma.article.count(),
    prisma.category.count()
  ]);
  const [recentProducts, recentArticles, files] = await Promise.all([
    prisma.product.findMany({ orderBy: { updatedAt: "desc" }, take: 5, select: { slug: true, name: true, updatedAt: true } }),
    prisma.article.findMany({ orderBy: { updatedAt: "desc" }, take: 5, select: { slug: true, title: true, updatedAt: true } }),
    uploadedFiles()
  ]);
  const when = (value) => new Date(value).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
  const totalUploads = files?.length || 0;

  return (
    <>
      <div className="admin-hero">
        <div>
          <h1>Olá, {user.name}</h1>
          <p className="lead" style={{ margin: 0 }}>Bem-vindo ao painel da Enerlight. Aqui você administra o conteúdo do site.</p>
        </div>
        <img src="/images/logo.webp" alt="Enerlight" width="160" height="40" />
      </div>

      <div className="admin-stats">
        <Link className="admin-stat" href="/admin/conteudo/produtos"><strong>{products}</strong><span>Produtos</span></Link>
        <Link className="admin-stat" href="/admin/conteudo/artigos"><strong>{articles}</strong><span>Artigos</span></Link>
        <Link className="admin-stat" href="/admin/conteudo/categorias"><strong>{categories}</strong><span>Categorias</span></Link>
        <Link className="admin-stat" href="/admin/conteudo/catalogos"><strong>{catalogs}</strong><span>Catálogos</span></Link>
        <Link className="admin-stat" href="/admin/conteudo/projetos"><strong>{projects}</strong><span>Projetos</span></Link>
        <Link className="admin-stat" href="/admin/conteudo/segmentos"><strong>{segments}</strong><span>Segmentos</span></Link>
        {user.role === "ADMIN" && <Link className="admin-stat" href="/admin/usuarios"><strong>{users}</strong><span>Usuários</span></Link>}
        <span className="admin-stat"><strong>{totalUploads}</strong><span>Arquivos enviados</span></span>
      </div>

      <div className="admin-dash-grid">
        <section className="admin-card">
          <h2>Atalhos</h2>
          <div className="admin-shortcuts">
            {shortcuts.map(([href, title, text]) => <Link key={href} href={href} className="admin-shortcut">
              <strong>{title}</strong><span>{text}</span>
            </Link>)}
          </div>
        </section>

        <section className="admin-card">
          <h2>Últimas alterações</h2>
          <h3 className="admin-sub">Produtos</h3>
          <ul className="admin-recent">
            {recentProducts.map((p) => <li key={p.slug}><Link href={`/admin/conteudo/produtos`}>{p.name}</Link><span>{when(p.updatedAt)}</span></li>)}
            {recentProducts.length === 0 && <li>Nenhum produto.</li>}
          </ul>
          <h3 className="admin-sub">Artigos</h3>
          <ul className="admin-recent">
            {recentArticles.map((a) => <li key={a.slug}><Link href={`/admin/conteudo/artigos`}>{a.title}</Link><span>{when(a.updatedAt)}</span></li>)}
            {recentArticles.length === 0 && <li>Nenhum artigo.</li>}
          </ul>
        </section>
      </div>

      <h2 style={{ marginTop: 28 }}>Arquivos enviados</h2>
      {files === null
        ? <p className="lead">A pasta uploads não existe neste servidor.</p>
        : files.length === 0
          ? <p className="lead">Nenhum arquivo em uploads.</p>
          : <table className="admin-table">
            <thead><tr><th>Arquivo</th><th>Tamanho</th><th>Abrir</th></tr></thead>
            <tbody>{files.map((f) => <tr key={f.name}>
              <td className="slug">{f.name}</td>
              <td>{(f.size / 1024).toFixed(0)} KB</td>
              <td><a href={`/uploads/${f.name}`} target="_blank" rel="noopener">/uploads/{f.name}</a></td>
            </tr>)}</tbody>
          </table>}
    </>
  );
}

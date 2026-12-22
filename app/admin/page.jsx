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

export default async function AdminHome() {
  const user = await getCurrentUser();
  const [users, products, catalogs, projects, segments, articles] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
    prisma.catalog.count(),
    prisma.project.count(),
    prisma.segment.count(),
    prisma.article.count()
  ]);
  const files = await uploadedFiles();

  return (
    <>
      <h1>Visão geral</h1>
      <p className="lead">Olá, {user.name}. Administre usuários e o conteúdo do site por aqui.</p>
      <div className="admin-stats">
        <Link className="admin-stat" href="/admin/conteudo/produtos"><strong>{products}</strong><span>Produtos</span></Link>
        <Link className="admin-stat" href="/admin/conteudo/catalogos"><strong>{catalogs}</strong><span>Catálogos</span></Link>
        <Link className="admin-stat" href="/admin/conteudo/projetos"><strong>{projects}</strong><span>Projetos</span></Link>
        <Link className="admin-stat" href="/admin/conteudo/segmentos"><strong>{segments}</strong><span>Segmentos</span></Link>
        <Link className="admin-stat" href="/admin/conteudo/artigos"><strong>{articles}</strong><span>Artigos</span></Link>
        {user.role === "ADMIN" && <Link className="admin-stat" href="/admin/usuarios"><strong>{users}</strong><span>Usuários</span></Link>}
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

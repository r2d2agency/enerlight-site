import Link from "next/link";
import { prisma } from "../../lib/db";
import { getCurrentUser } from "../../lib/auth";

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
    </>
  );
}

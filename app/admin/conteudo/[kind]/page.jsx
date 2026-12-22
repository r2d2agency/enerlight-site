import { notFound } from "next/navigation";
import { prisma } from "../../../../lib/db";
import { contentConfig } from "../config";
import { deleteContent } from "../../actions";
import { ContentForm } from "./content-form";
import { ImportProducts } from "./import-products";

export const dynamic = "force-dynamic";

export default async function ContentPage({ params, searchParams }) {
  const { kind } = await params;
  const config = contentConfig[kind];
  if (!config) notFound();

  const { q, categoria } = await searchParams;
  const categories = kind === "produtos" || kind === "categorias" ? await prisma.category.findMany({ orderBy: { name: "asc" } }) : [];

  const where = {};
  if (kind === "produtos") {
    if (q) where.OR = [{ name: { contains: q, mode: "insensitive" } }, { code: { contains: q, mode: "insensitive" } }, { slug: { contains: q, mode: "insensitive" } }];
    if (categoria) where.categories = { some: { slug: categoria } };
  }

  const items = await prisma[config.model].findMany({
    where,
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: config.model === "product"
      ? { images: true, videos: true, specs: true, categories: true }
      : undefined
  });

  const categoryName = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  function display(item, column) {
    const value = item[column];
    if (column === "published") {
      return <span className={`admin-pill ${value ? "admin-pill--on" : "admin-pill--off"}`}>{value ? "Publicado" : "Rascunho"}</span>;
    }
    if (column === "parentId") return value ? (categoryName[value] || value) : "Principal";
    return value ?? "—";
  }

  return (
    <>
      <h1>{config.title}</h1>
      <p className="lead">{config.lead}</p>

      {kind === "produtos" && <>
        <form className="admin-toolbar" method="get">
          <input name="q" defaultValue={q || ""} placeholder="Buscar por nome, código ou slug" aria-label="Buscar produtos" className="admin-search" />
          <select name="categoria" defaultValue={categoria || ""} aria-label="Filtrar por categoria">
            <option value="">Todas as categorias</option>
            {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
          <button className="admin-btn" type="submit">Filtrar</button>
          {(q || categoria) && <a className="admin-btn admin-btn--ghost" href={`/admin/conteudo/${kind}`}>Limpar</a>}
        </form>
        {categories.length > 0 && <div className="admin-chips">
          <a className={`admin-chip ${!categoria ? "active" : ""}`} href={`/admin/conteudo/${kind}${q ? `?q=${encodeURIComponent(q)}` : ""}`}>Todas</a>
          {categories.map((c) => <a key={c.id} className={`admin-chip ${categoria === c.slug ? "active" : ""}`} href={`/admin/conteudo/${kind}?categoria=${c.slug}${q ? `&q=${encodeURIComponent(q)}` : ""}`}>{c.name}</a>)}
        </div>}
        <p className="hint" style={{ margin: "0 0 12px" }}>{items.length} produto(s) encontrado(s).</p>
        <details className="admin-card admin-import">
          <summary>Importar planilha do Excel</summary>
          <ImportProducts />
        </details>
      </>}

      {kind === "produtos" ? <div className="admin-product-grid">
        {items.map((item) => <article className="admin-product" key={item.id}>
          <div className="admin-product-media">{item.image ? <img src={item.image} alt="" /> : <span>sem foto</span>}</div>
          <div className="admin-product-body">
            <p className="admin-product-cat">{item.category}{item.code ? ` · ${item.code}` : ""}</p>
            <h3>{item.name}</h3>
            <p className="admin-product-slug">{item.slug}</p>
            <div className="admin-product-tags">
              {item.categories.map((c) => <span key={c.id} className="admin-pill admin-pill--admin">{c.name}</span>)}
              <span className={`admin-pill ${item.published ? "admin-pill--on" : "admin-pill--off"}`}>{item.published ? "Publicado" : "Rascunho"}</span>
            </div>
            <div className="admin-row-actions">
              <ContentForm kind={kind} fields={config.fields} item={item} categories={categories} trigger="Editar" />
              <form action={deleteContent.bind(null, kind)}>
                <input type="hidden" name="id" value={item.id} />
                <button className="admin-btn admin-btn--danger" type="submit">Excluir</button>
              </form>
            </div>
          </div>
        </article>)}
        {items.length === 0 && <p className="lead">Nenhum produto encontrado.</p>}
      </div> : <>
        <div className="admin-card admin-editor">
          <h2>Novo item</h2>
          <ContentForm kind={kind} fields={config.fields} categories={categories} />
        </div>
        <table className="admin-table">
          <thead>
            <tr>{config.columns.map((column) => <th key={column}>{column}</th>)}<th>Ações</th></tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                {config.columns.map((column) => <td key={column} className={column === "slug" ? "slug" : ""}>{display(item, column)}</td>)}
                <td>
                  <div className="admin-row-actions">
                    <ContentForm kind={kind} fields={config.fields} item={item} categories={categories} trigger="Editar" />
                    <form action={deleteContent.bind(null, kind)}>
                      <input type="hidden" name="id" value={item.id} />
                      <button className="admin-btn admin-btn--danger" type="submit">Excluir</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={config.columns.length + 1}>Nenhum item encontrado.</td></tr>}
          </tbody>
        </table>
      </>}

      {kind === "produtos" && <details className="admin-card admin-editor" style={{ marginTop: 20 }}>
        <summary>Adicionar produto</summary>
        <ContentForm kind={kind} fields={config.fields} categories={categories} />
      </details>}
    </>
  );
}

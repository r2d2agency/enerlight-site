import { notFound } from "next/navigation";
import { prisma } from "../../../../lib/db";
import { contentConfig } from "../config";
import { deleteContent } from "../../actions";
import { ContentForm } from "./content-form";

export const dynamic = "force-dynamic";

export default async function ContentPage({ params }) {
  const { kind } = await params;
  const config = contentConfig[kind];
  if (!config) notFound();

  const items = await prisma[config.model].findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }] });

  function display(item, column) {
    const value = item[column];
    if (column === "published") {
      return <span className={`admin-pill ${value ? "admin-pill--on" : "admin-pill--off"}`}>{value ? "Publicado" : "Rascunho"}</span>;
    }
    return value ?? "—";
  }

  return (
    <>
      <h1>{config.title}</h1>
      <p className="lead">{config.lead}</p>

      <div className="admin-card admin-editor">
        <h2>Novo item</h2>
        <ContentForm kind={kind} fields={config.fields} />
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
                  <ContentForm kind={kind} fields={config.fields} item={item} trigger="Editar" />
                  <form action={deleteContent.bind(null, kind)}>
                    <input type="hidden" name="id" value={item.id} />
                    <button className="admin-btn admin-btn--danger" type="submit">Excluir</button>
                  </form>
                </div>
              </td>
            </tr>
          ))}
          {items.length === 0 && <tr><td colSpan={config.columns.length + 1}>Nenhum item cadastrado.</td></tr>}
        </tbody>
      </table>
    </>
  );
}

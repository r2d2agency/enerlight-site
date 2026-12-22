"use client";

import { useState } from "react";

const fmt = (value) => value ? new Date(value).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }) : "";

// Lista de artigos com filtro por data (mais recentes, mais antigos ou período).
export default function ArticleFilter({ articles }) {
  const [sort, setSort] = useState("recentes");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const visible = articles
    .filter((a) => {
      const d = new Date(a.publishedAt || 0).getTime();
      if (from && d < new Date(from).getTime()) return false;
      if (to && d > new Date(to).getTime() + 86399999) return false;
      return true;
    })
    .sort((a, b) => sort === "antigos"
      ? new Date(a.publishedAt || 0) - new Date(b.publishedAt || 0)
      : new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));

  return <>
    <div className="article-tools">
      <label>De <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
      <label>Até <input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
      <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar artigos">
        <option value="recentes">Mais recentes</option>
        <option value="antigos">Mais antigos</option>
      </select>
      {(from || to) && <button type="button" className="action action--outline" onClick={() => { setFrom(""); setTo(""); }}>Limpar</button>}
    </div>
    <div className="article-grid">{visible.map(({ slug, label, title, description, publishedAt }) => <article className="article-card interactive-card" key={slug}>
      <p className="article-label">{label}{publishedAt ? ` · ${fmt(publishedAt)}` : ""}</p><h3>{title}</h3><p>{description}</p>
      <a className="action action--dark" href={`/artigos/${slug}`}>Ler artigo</a>
    </article>)}</div>
    {visible.length === 0 && <p>Nenhum artigo no período selecionado.</p>}
  </>;
}

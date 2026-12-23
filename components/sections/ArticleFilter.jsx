"use client";

import { useMemo, useState } from "react";

const fmt = (value) => value ? new Date(value).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }) : "";

// Experiência completa do blog: busca, filtro por categoria e por data.
export default function ArticleFilter({ articles, featured = false }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("recentes");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const categories = useMemo(() => {
    const map = new Map();
    for (const a of articles) for (const c of a.categories || []) map.set(c.id, c.name);
    return [...map];
  }, [articles]);

  const text = query.trim().toLowerCase();
  const visible = articles
    .filter((a) => {
      const d = new Date(a.publishedAt || 0).getTime();
      if (from && d < new Date(from).getTime()) return false;
      if (to && d > new Date(to).getTime() + 86399999) return false;
      if (category && !(a.categories || []).some((c) => c.id === category)) return false;
      if (text && ![a.title, a.description, a.label].some((v) => v?.toLowerCase().includes(text))) return false;
      return true;
    })
    .sort((a, b) => sort === "antigos"
      ? new Date(a.publishedAt || 0) - new Date(b.publishedAt || 0)
      : new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));

  const [lead, ...rest] = featured ? visible : [];

  return <>
    <div className="blog-tools">
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar artigos" aria-label="Buscar artigos" />
      {categories.length > 0 && <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filtrar por categoria">
        <option value="">Todas as categorias</option>
        {categories.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>}
      <label>De <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
      <label>Até <input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
      <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar artigos">
        <option value="recentes">Mais recentes</option>
        <option value="antigos">Mais antigos</option>
      </select>
      {(from || to || query || category) && <button type="button" className="action action--outline" onClick={() => { setFrom(""); setTo(""); setQuery(""); setCategory(""); }}>Limpar</button>}
    </div>
    <p className="blog-count">{visible.length} artigo(s)</p>

    {featured && lead && <a className="blog-lead interactive-card" href={`/artigos/${lead.slug}`}>
      <div className="blog-lead-media">{lead.cover ? <img src={lead.cover} alt="" /> : <span>{lead.label}</span>}</div>
      <div className="blog-lead-copy">
        <p className="article-label">{lead.label}{lead.publishedAt ? ` · ${fmt(lead.publishedAt)}` : ""}</p>
        <h2>{lead.title}</h2>
        <p>{lead.description}</p>
        <span className="action action--dark">Ler artigo</span>
      </div>
    </a>}

    <div className="article-grid">{(featured ? rest : visible).map(({ slug, label, title, description, publishedAt, cover }) => <article className="article-card interactive-card" key={slug}>
      {cover && <img className="article-card-cover" src={cover} alt="" loading="lazy" />}
      <p className="article-label">{label}{publishedAt ? ` · ${fmt(publishedAt)}` : ""}</p><h3>{title}</h3><p>{description}</p>
      <a className="action action--dark" href={`/artigos/${slug}`}>Ler artigo</a>
    </article>)}</div>
    {visible.length === 0 && <p>Nenhum artigo encontrado.</p>}
  </>;
}

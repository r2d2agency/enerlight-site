"use client";

import { useEffect, useRef, useState } from "react";

// Extrai o id de um link do YouTube (watch, youtu.be, shorts, embed).
function youtubeId(url) {
  const match = url?.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return match ? match[1] : null;
}

function Modal({ product, onClose }) {
  const dialog = useRef(null);
  const photos = [product.image, ...(product.images?.map((i) => i.url) || [])].filter(Boolean);
  const [photo, setPhoto] = useState(0);
  const [video, setVideo] = useState(null);

  useEffect(() => {
    dialog.current?.showModal();
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  return (
    <dialog ref={dialog} className="product-modal" onClose={onClose} aria-label={product.name}>
      <button className="product-modal-close" type="button" onClick={onClose} aria-label="Fechar">×</button>
      <div className="product-modal-grid">
        <div className="product-modal-media">
          {video !== null
            ? <div className="product-modal-video"><iframe src={`https://www.youtube-nocookie.com/embed/${youtubeId(product.videos[video].url)}`} title={product.videos[video].title || product.name} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" /></div>
            : photos.length
              ? <img className="product-modal-photo" src={photos[photo]} alt={product.name} />
              : null}
          {photos.length > 1 && video === null && <div className="product-modal-thumbs">{photos.map((url, i) => <button key={url} type="button" className={i === photo ? "active" : ""} onClick={() => setPhoto(i)}><img src={url} alt="" /></button>)}</div>}
          {product.videos?.length > 0 && <div className="product-modal-videos">
            <button type="button" className={video === null ? "active" : ""} onClick={() => setVideo(null)}>Fotos</button>
            {product.videos.map((v, i) => <button key={v.id || i} type="button" className={video === i ? "active" : ""} onClick={() => setVideo(i)}>▶ {v.title || `Vídeo ${i + 1}`}</button>)}
          </div>}
        </div>

        <div className="product-modal-copy">
          <p className="article-label">{product.category}{product.code ? ` · ${product.code}` : ""}</p>
          <h2>{product.name}</h2>
          <p>{product.description}</p>

          {product.specs?.length > 0 && <table className="product-specs">
            <caption>Dados técnicos</caption>
            <tbody>{product.specs.map((s) => <tr key={s.id || s.title}><th scope="row">{s.title}</th><td>{s.value}</td></tr>)}</tbody>
          </table>}

          <div className="product-modal-actions">
            {product.datasheetUrl && <a className="action action--dark" href={product.datasheetUrl} target="_blank" rel="noopener">Datasheet (PDF)</a>}
            {product.pdf && <a className="action action--yellow" href={`/catalogos/enerlight-${product.pdf}.pdf`} target="_blank" rel="noopener">Catálogo</a>}
            <a className="action action--outline" href="/contato">Solicitar orçamento</a>
          </div>
        </div>
      </div>
    </dialog>
  );
}

// Vitrine com busca e filtro por categoria.
export default function ProductCatalog({ products }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [selected, setSelected] = useState(null);

  const categories = Object.values(products.reduce((acc, p) => {
    for (const c of p.categories || []) acc[c.id] = c;
    return acc;
  }, {}));

  const text = query.trim().toLowerCase();
  const visible = products.filter((p) => {
    const matchesText = !text || [p.name, p.code, p.description].some((v) => v?.toLowerCase().includes(text));
    const matchesCategory = !category || (p.categories || []).some((c) => c.id === category);
    return matchesText && matchesCategory;
  });

  return <>
    <div className="catalog-tools">
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar produto, código ou descrição" aria-label="Buscar produtos" />
      <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filtrar por categoria">
        <option value="">Todas as categorias</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <span className="catalog-count">{visible.length} produto(s)</span>
    </div>

    <div className="product-grid">
      {visible.map((product) => <article className="featured-product interactive-card" key={product.id || product.slug}>
        <button type="button" className="product-open" onClick={() => setSelected(product)} aria-label={`Ver detalhes de ${product.name}`}>
          <div className="featured-product-media"><img src={product.image || `/images/produtos/${product.slug}.webp`} alt={`Luminária Enerlight ${product.name}`} width="360" height="210" loading="lazy" /></div>
          <div className="featured-product-copy">
            <p className="article-label">{product.category}{product.code ? ` · ${product.code}` : ""}</p>
            <h3>{product.name}</h3>
            <p>{product.description}</p>
            <span className="action action--dark">Ver detalhes</span>
          </div>
        </button>
      </article>)}
    </div>
    {visible.length === 0 && <p className="catalog-empty">Nenhum produto encontrado.</p>}

    {selected && <Modal product={selected} onClose={() => setSelected(null)} />}
  </>;
}
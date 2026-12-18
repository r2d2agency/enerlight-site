import { Kicker } from "../ui";
import { getCatalogs } from "../../lib/content";

export default async function Catalogs() {
  const catalogs = await getCatalogs();
  return <section className="catalogs" id="catalogos" aria-labelledby="catalogs-title">
    <div className="wrap">
      <div className="section-copy">
        <Kicker>Catálogos de produtos</Kicker>
        <h2 id="catalogs-title">Consulte nossas linhas de iluminação.</h2>
        <p>Veja os modelos e as especificações técnicas de cada linha ou baixe o PDF para consultar depois.</p>
      </div>
      <ul className="catalog-grid">{catalogs.map(({ slug, title, pdf, image }) => {
        const href = pdf || `/catalogos/enerlight-${slug}.pdf`;
        return <li key={slug} className="catalog-card">
          <img src={image || `/images/catalogos/${slug}.webp`} alt="" width="215" height="300" loading="lazy" />
          <div className="catalog-copy">
            <h3>{title}</h3>
            <div className="catalog-actions">
              <a className="action action--dark" href={href} target="_blank" rel="noopener" aria-label={`Ver catálogo ${title} online, em nova aba`}>Ver online</a>
              <a className="action action--yellow" href={href} download aria-label={`Baixar PDF de ${title}`}>Baixar PDF</a>
            </div>
          </div>
        </li>;
      })}</ul>
    </div>
  </section>;
}

import { Arrow, Kicker } from "../ui";
import { getSegments } from "../../lib/content";

// Usado pelo Header; lê do banco com fallback estático.
export async function getSegmentList() {
  return getSegments();
}

export default async function Segments() {
  const segments = await getSegments();
  return <section className="segments" id="segmentos" aria-labelledby="segments-title">
    <div className="wrap segments-layout">
      <div className="section-copy">
        <Kicker>Segmentos atendidos</Kicker>
        <h2 id="segments-title">Soluções para cada mercado.</h2>
        <p>Projetos e produtos desenvolvidos para atender às necessidades e desafios de diferentes ambientes.</p>
        <a className="action action--outline" href="#mercados">Explorar segmentos <Arrow /></a>
      </div>
      <div className="market-grid" id="mercados" tabIndex={-1}>{segments.map(({ slug, title, description, photo, href }) => <details key={slug} id={`segmento-${slug}`} name="mercado" className="market">
        <summary style={{ "--market-photo": `url(/images/${photo || `${slug}.webp`})` }}><span>{title}</span><i><Arrow /></i></summary>
        <div className="market-detail"><p>{description}</p><a href={href || "#contato"}>{slug === "postos" ? "Conhecer a Linha Petro" : "Conversar sobre meu projeto"} <Arrow /></a></div>
      </details>)}</div>
    </div>
  </section>;
}

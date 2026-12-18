import { Action, Kicker } from "../ui";
import { getProducts } from "../../lib/content";

export default async function Products() {
  const highlights = await getProducts();
  return <section className="products band" id="produtos" aria-labelledby="products-title">
    <div className="wrap products-inner">
      <div className="section-copy">
        <Kicker>Tecnologia e performance</Kicker>
        <h2 id="products-title">Produtos desenvolvidos para grandes desafios.</h2>
        <p>Utilizamos LEDs OSRAM e drivers Philips em modelos de nossas linhas, com componentes selecionados para oferecer qualidade e confiabilidade.</p>
        <Action href="#catalogos">Conheça nossas linhas</Action>
      </div>
      <img className="product-photo" src="/images/luminaria.webp" alt="Luminária LED industrial Enerlight" width="700" height="420" loading="lazy" />
    </div>
    <div className="featured-products">
      <div className="wrap">
        <div className="section-copy"><Kicker>Conheça os modelos</Kicker><h2>Luminárias em destaque.</h2></div>
        <div className="product-grid">{highlights.map(({ slug, name, category, description, image, pdf, pdfPage }) => <article className="featured-product interactive-card" key={slug}>
          <div className="featured-product-media"><img src={image || `/images/produtos/${slug}.webp`} alt={`Luminária Enerlight ${name}`} width="360" height="210" loading="lazy" /></div>
          <div className="featured-product-copy"><p className="article-label">{category}</p><h3>{name}</h3><p>{description}</p>
          <Action href={`/catalogos/enerlight-${pdf}.pdf${pdfPage ? `#page=${pdfPage}` : ""}`} variant="dark">Ver especificações</Action></div>
        </article>)}</div>
      </div>
    </div>
  </section>;
}

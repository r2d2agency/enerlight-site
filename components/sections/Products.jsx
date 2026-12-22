import { Action, Kicker } from "../ui";
import { getProducts } from "../../lib/content";
import ProductCatalog from "./ProductCatalog";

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
        <ProductCatalog products={highlights} />
        <div className="products-more"><Action href="/produtos" variant="dark">Ver todos os produtos</Action></div>
      </div>
    </div>
  </section>;
}

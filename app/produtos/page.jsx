import Header from "../../components/sections/Header";
import Contact from "../../components/sections/Contact";
import ProductCatalog from "../../components/sections/ProductCatalog";
import { getProducts, getSegments } from "../../lib/content";
import { Kicker, Action } from "../../components/ui";
import { pageMeta } from "../../lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Produtos | Luminárias LED Enerlight",
  description: "Catálogo completo de luminárias LED da Enerlight: postos, indústrias, iluminação pública, projetores e aplicações comerciais. Filtre por categoria e veja os detalhes.",
  path: "/produtos"
});

export default async function ProductsPage() {
  const [products, segments] = await Promise.all([getProducts(), getSegments()]);
  return <>
    <Header homePath="/" segmentList={segments} />
    <main className="wrap inner-page" id="inicio">
      <Kicker>Catálogo</Kicker>
      <h1>Nossos produtos.</h1>
      <p>Filtre por categoria ou busque pelo nome, código ou descrição. Clique em um produto para ver fotos, vídeos e dados técnicos.</p>
      <ProductCatalog products={products} />
      <div style={{ marginTop: 28 }}><Action href="/contato" variant="dark">Solicitar orçamento</Action></div>
    </main>
    <Contact />
  </>;
}

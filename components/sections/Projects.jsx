import { Action, Kicker } from "../ui";
import { getProjects } from "../../lib/content";

export default async function Projects() {
  const projects = await getProjects();
  return <section className="projects case-section" id="projetos" aria-labelledby="projects-title">
    <div className="wrap">
      <div className="section-copy">
        <Kicker>Obras realizadas</Kicker>
        <h2 id="projects-title">Do Maracanã à iluminação pública de Rio Preto.</h2>
        <p>Conheça aplicações da Enerlight em diferentes tipos de operação.</p>
      </div>
      <div className="case-grid">{projects.map(({ slug, name, category, photo, text, illustrative }) => <article className="case-card" id={`obra-${slug}`} key={slug}>
        {photo && <img src={`/images/${photo}`} alt="" width="480" height="270" loading="lazy" />}
        <div className="case-copy"><span>{category}{illustrative && " · Imagem ilustrativa"}</span><h3>{name}</h3><p>{text}</p></div>
      </article>)}</div>
      <Action href="/contato?assunto=projeto" variant="dark">Fale sobre sua obra</Action>
    </div>
  </section>;
}

// Configuração das telas de conteúdo: título, modelo Prisma e campos do formulário.
export const contentConfig = {
  produtos: {
    title: "Produtos",
    lead: "Produtos em destaque exibidos na home.",
    model: "product",
    columns: ["name", "category", "slug", "published"],
    fields: [
      { name: "name", label: "Nome", type: "text", required: true },
      { name: "slug", label: "Identificador (slug)", type: "text", required: true, hint: "Usado na imagem e no endereço. Ex.: petro-e100" },
      { name: "category", label: "Categoria", type: "text", required: true },
      { name: "description", label: "Descrição", type: "textarea", full: true },
      { name: "image", label: "Imagem", type: "text", hint: "Caminho em public, ex.: /images/produtos/petro-e100.webp" },
      { name: "pdf", label: "Catálogo (PDF)", type: "text", hint: "Ex.: petro" },
      { name: "pdfPage", label: "Página do PDF", type: "number" },
      { name: "order", label: "Ordem", type: "number" },
      { name: "published", label: "Publicado", type: "checkbox" }
    ]
  },
  catalogos: {
    title: "Catálogos",
    lead: "PDFs das linhas de luminárias.",
    model: "catalog",
    columns: ["title", "slug", "published"],
    fields: [
      { name: "title", label: "Título", type: "text", required: true },
      { name: "slug", label: "Identificador (slug)", type: "text", required: true },
      { name: "pdf", label: "Arquivo PDF", type: "text", required: true, hint: "Ex.: /catalogos/enerlight-petro.pdf" },
      { name: "image", label: "Capa", type: "text", hint: "Ex.: /images/catalogos/petro.webp" },
      { name: "order", label: "Ordem", type: "number" },
      { name: "published", label: "Publicado", type: "checkbox" }
    ]
  },
  projetos: {
    title: "Projetos",
    lead: "Obras e aplicações exibidas na home.",
    model: "project",
    columns: ["name", "category", "slug", "published"],
    fields: [
      { name: "name", label: "Nome", type: "text", required: true },
      { name: "slug", label: "Identificador (slug)", type: "text", required: true },
      { name: "category", label: "Categoria", type: "text", required: true },
      { name: "photo", label: "Foto", type: "text", hint: "Ex.: obras/maracana.webp (dentro de /images)" },
      { name: "text", label: "Descrição", type: "textarea", full: true },
      { name: "illustrative", label: "Imagem ilustrativa", type: "checkbox" },
      { name: "order", label: "Ordem", type: "number" },
      { name: "published", label: "Publicado", type: "checkbox" }
    ]
  },
  segmentos: {
    title: "Segmentos",
    lead: "Segmentos de mercado do site.",
    model: "segment",
    columns: ["title", "slug", "published"],
    fields: [
      { name: "title", label: "Título", type: "text", required: true },
      { name: "slug", label: "Identificador (slug)", type: "text", required: true },
      { name: "description", label: "Descrição", type: "textarea", full: true },
      { name: "photo", label: "Foto", type: "text", hint: "Ex.: postos.webp" },
      { name: "href", label: "Link", type: "text", hint: "Opcional. Ex.: /segmentos/petro" },
      { name: "order", label: "Ordem", type: "number" },
      { name: "published", label: "Publicado", type: "checkbox" }
    ]
  },
  artigos: {
    title: "Artigos",
    lead: "Textos técnicos da página de artigos.",
    model: "article",
    columns: ["title", "label", "slug", "published"],
    fields: [
      { name: "title", label: "Título", type: "text", required: true, full: true },
      { name: "slug", label: "Identificador (slug)", type: "text", required: true },
      { name: "label", label: "Etiqueta", type: "text", hint: "Ex.: IRC, IP, Garantia" },
      { name: "description", label: "Resumo", type: "textarea", full: true },
      { name: "paragraphs", label: "Parágrafos", type: "textarea", full: true, hint: "Separe cada parágrafo por uma linha em branco." },
      { name: "sourceLabel", label: "Fonte (texto)", type: "text" },
      { name: "sourceHref", label: "Fonte (link)", type: "text" },
      { name: "order", label: "Ordem", type: "number" },
      { name: "published", label: "Publicado", type: "checkbox" }
    ]
  }
};

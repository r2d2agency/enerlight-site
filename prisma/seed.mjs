// Popula o banco com o conteúdo atual do site e cria o primeiro administrador.
// Uso: npm run db:seed  (requer DATABASE_URL, AUTH_SECRET e ADMIN_EMAIL/ADMIN_PASSWORD)
import { PrismaClient } from "@prisma/client";
import { loadEnvFile } from "node:process";
import { randomBytes, scryptSync } from "node:crypto";

// Mesmo formato de lib/password.js: scrypt:<salt hex>:<hash hex>
function hashPassword(password) {
  const salt = randomBytes(16);
  return `scrypt:${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`;
}

// O Node não lê .env sozinho: carrega se existir (variáveis já definidas no
// ambiente do container têm prioridade).
try {
  loadEnvFile(".env");
} catch {
  // sem .env: usa as variáveis do ambiente
}

const prisma = new PrismaClient();

const categories = [
  { slug: "linhas", name: "Linhas" },
  { slug: "linha-petro", name: "Linha Petro", parent: "linhas" },
  { slug: "linha-projetores", name: "Linha Projetores", parent: "linhas" },
  { slug: "linha-publica", name: "Linha Pública", parent: "linhas" }
];

const products = [
  { slug: "petro-e100", code: "PE-100", name: "Petro E100", category: "Linha Petro", description: "Luminária para forro de postos e lojas de conveniência.", pdf: "petro", pdfPage: 3, order: 0, categories: ["linha-petro"] },
  { slug: "proj-e100", code: "PR-100", name: "Proj E100", category: "Linha Projetores", description: "Projetor LED para aplicações esportivas e áreas comuns.", pdf: "projetores", pdfPage: 3, order: 1, categories: ["linha-projetores"] },
  { slug: "lpv-st60", code: "LP-60", name: "LPV ST60", category: "Linha Pública", description: "Luminária LED para projetos de iluminação viária.", pdf: "publica", pdfPage: 3, order: 2, categories: ["linha-publica"] }
];

const catalogs = [
  { slug: "petro", title: "Modulares Petro" },
  { slug: "projetores", title: "Projetores" },
  { slug: "industriais", title: "Modulares Industriais" },
  { slug: "publica", title: "Iluminação Pública" },
  { slug: "comerciais", title: "Iluminação Comercial" }
].map((item, order) => ({ ...item, pdf: `/catalogos/enerlight-${item.slug}.pdf`, order }));

const projects = [
  { slug: "maracana", name: "Maracanã", category: "Iluminação esportiva", photo: "obras/maracana.webp", text: "Projetores LED para a iluminação esportiva do estádio." },
  { slug: "rio-preto", name: "São José do Rio Preto", category: "Iluminação pública", photo: "obras/rio-preto.webp", text: "Iluminação da alça Jordão Reis e aplicação ornamental na Represa Municipal." },
  { slug: "atacado", name: "Grandes redes de atacado", category: "Iluminação comercial", photo: "supermercados.webp", text: "Soluções para corredores, áreas de exposição e espaços operacionais.", illustrative: true },
  { slug: "postos", name: "Posto Chiesa JK", category: "Postos de combustíveis", photo: "obras/posto-chiesa.webp", text: "Iluminação do posto e da loja de conveniência." }
].map((item, order) => ({ ...item, order }));

const segments = [
  ["postos", "Postos de Combustíveis", "Iluminação para pistas de abastecimento, marquises e lojas de conveniência.", "/segmentos/petro"],
  ["industrias", "Indústrias", "Projetos para galpões, áreas produtivas, centros de distribuição e pátios."],
  ["supermercados", "Supermercados", "Iluminação para corredores, áreas de venda e estoques."],
  ["publica", "Iluminação Pública", "Soluções para vias, praças e espaços públicos."],
  ["concessionarias", "Concessionárias", "Iluminação para showrooms, oficinas e áreas externas."]
].map(([slug, title, description, href], order) => ({ slug, title, description, href: href || null, photo: `${slug}.webp`, order }));

const articles = [
  {
    slug: "irc-na-iluminacao", label: "IRC", title: "Por que o IRC importa na iluminação?",
    description: "Entenda como a luz influencia a aparência das cores e onde esse índice merece atenção.",
    paragraphs: [
      "O Índice de Reprodução de Cor (IRC) indica a fidelidade média com que uma fonte de luz reproduz as cores em comparação com uma referência. Um IRC mais alto indica maior fidelidade média nessa comparação.",
      "Em supermercados, showrooms e áreas de inspeção, perceber diferenças de cor pode fazer parte do trabalho. Na especificação, avalie o IRC junto com a temperatura de cor, o nível de iluminação e a tarefa realizada no local."
    ],
    sourceLabel: "U.S. Department of Energy · LED Color Characteristics",
    sourceHref: "https://www.energy.gov/sites/default/files/2016/08/f33/led-color-characteristics-factsheet.pdf"
  },
  {
    slug: "grau-de-protecao-ip", label: "IP", title: "O que o grau de proteção IP diz sobre a luminária?",
    description: "Aprenda a interpretar os dois dígitos e a considerar poeira, água e limpeza na especificação.",
    paragraphs: [
      "O código IP classifica a proteção oferecida pelo invólucro. O primeiro dígito indica a proteção contra acesso a partes perigosas e entrada de sólidos. O segundo indica a proteção contra a entrada de água.",
      "IP66 indica um invólucro estanque à poeira e protegido contra jatos fortes de água nas condições de ensaio. Para áreas externas, industriais ou sujeitas a lavagem, compare o grau IP do modelo com a exposição real e as instruções de instalação."
    ],
    sourceLabel: "IEC 60529 · Graus de proteção de invólucros",
    sourceHref: "https://webstore.iec.ch/en/publication/2452"
  },
  {
    slug: "garantia-das-luminarias", label: "Garantia", title: "Como conferir a garantia da sua luminária?",
    description: "Grande parte das luminárias Enerlight conta com cinco anos de garantia. Consulte o prazo do seu modelo.",
    paragraphs: [
      "Grande parte das luminárias Enerlight conta com cinco anos de garantia. Os catálogos das linhas Petro e Projetores, por exemplo, informam esse prazo em modelos dessas linhas.",
      "Antes da compra, confirme o prazo e as condições aplicáveis ao modelo escolhido. Guarde a nota fiscal e siga as instruções de instalação e uso. Se precisar de atendimento, tenha em mãos o modelo e os dados da compra."
    ],
    sourceLabel: "Catálogos oficiais Enerlight",
    sourceHref: "/#catalogos"
  }
].map((item, order) => ({ ...item, order }));

async function main() {
  const categoryIds = {};
  for (const { slug, name, parent } of categories) {
    const row = await prisma.category.upsert({
      where: { slug },
      update: { name },
      create: { slug, name }
    });
    categoryIds[slug] = row.id;
  }
  // Segundo passo: vincula subcategorias à categoria mãe.
  for (const { slug, parent } of categories) {
    if (parent) await prisma.category.update({ where: { slug }, data: { parentId: categoryIds[parent] } });
  }

  for (const { categories: productCategories = [], ...data } of products) {
    const links = { connect: productCategories.map((slug) => ({ id: categoryIds[slug] })) };
    await prisma.product.upsert({
      where: { slug: data.slug },
      update: data,
      create: { ...data, categories: links }
    });
    await prisma.product.update({ where: { slug: data.slug }, data: { categories: links } });
  }
  for (const data of catalogs) {
    await prisma.catalog.upsert({ where: { slug: data.slug }, update: data, create: data });
  }
  for (const data of projects) {
    await prisma.project.upsert({ where: { slug: data.slug }, update: data, create: data });
  }
  for (const data of segments) {
    await prisma.segment.upsert({ where: { slug: data.slug }, update: data, create: data });
  }
  const articleCategories = { "irc-na-iluminacao": "linha-petro", "grau-de-protecao-ip": "linha-projetores", "garantia-das-luminarias": "linha-publica" };
  for (const { ...data } of articles) {
    await prisma.article.upsert({ where: { slug: data.slug }, update: data, create: data });
    const cat = articleCategories[data.slug];
    if (cat) await prisma.article.update({ where: { slug: data.slug }, data: { categories: { connect: { id: categoryIds[cat] } } } });
  }

  const email = (process.env.ADMIN_EMAIL || "admin@enerlight.com.br").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    console.warn("ADMIN_PASSWORD não definida: administrador não foi criado. Defina a variável e rode de novo.");
  } else {
    // Ao rodar de novo, redefine a senha para a ADMIN_PASSWORD informada.
    await prisma.user.upsert({
      where: { email },
      update: { role: "ADMIN", active: true, passwordHash: hashPassword(password) },
      create: { email, name: "Administrador", role: "ADMIN", active: true, passwordHash: hashPassword(password) }
    });
    console.log(`Administrador pronto: ${email}`);
  }

  console.log("Conteúdo inicial populado.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { prisma } from "../../lib/db";
import {
  createSession,
  destroySession,
  getCurrentUser,
  hashPassword,
  requireAdmin,
  verifyPassword
} from "../../lib/auth";

function str(form, key) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function bool(form, key) {
  return form.get(key) === "on" || form.get(key) === "true";
}

function int(form, key) {
  const value = parseInt(str(form, key), 10);
  return Number.isFinite(value) ? value : 0;
}

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Sessão expirada. Entre novamente.");
  return user;
}

// ---------- Autenticação ----------

export async function loginAction(prev, form) {
  const email = str(form, "email").toLowerCase();
  const password = str(form, "password");
  if (!email || !password) return { error: "Informe e-mail e senha." };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.active || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "E-mail ou senha inválidos." };
  }
  await createSession(user);
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

// ---------- Usuários ----------

export async function saveUser(prev, form) {
  await requireAdmin();
  const id = str(form, "id");
  const name = str(form, "name");
  const email = str(form, "email").toLowerCase();
  const role = str(form, "role") === "ADMIN" ? "ADMIN" : "EDITOR";
  const active = bool(form, "active");
  const password = str(form, "password");

  if (!name || !email) return { error: "Nome e e-mail são obrigatórios." };
  if (!id && password.length < 8) return { error: "A senha inicial precisa ter ao menos 8 caracteres." };
  if (id && password && password.length < 8) return { error: "A nova senha precisa ter ao menos 8 caracteres." };

  try {
    if (id) {
      const data = { name, email, role, active };
      if (password) data.passwordHash = await hashPassword(password);
      await prisma.user.update({ where: { id }, data });
    } else {
      await prisma.user.create({
        data: { name, email, role, active, passwordHash: await hashPassword(password) }
      });
    }
  } catch (error) {
    if (error?.code === "P2002") return { error: "Já existe um usuário com este e-mail." };
    throw error;
  }
  revalidatePath("/admin/usuarios");
  return { ok: "Usuário salvo." };
}

export async function deleteUser(form) {
  const admin = await requireAdmin();
  const id = String(form.get("id"));
  if (id === admin.id) return;
  const remaining = await prisma.user.count({ where: { role: "ADMIN", active: true } });
  const target = await prisma.user.findUnique({ where: { id } });
  if (target?.role === "ADMIN" && remaining <= 1) return;
  await prisma.user.delete({ where: { id } });
  revalidatePath("/admin/usuarios");
}

// ---------- Conteúdo genérico ----------

const CONTENT = {
  produtos: { model: "product", path: "/admin/conteudo/produtos" },
  categorias: { model: "category", path: "/admin/conteudo/categorias" },
  catalogos: { model: "catalog", path: "/admin/conteudo/catalogos" },
  projetos: { model: "project", path: "/admin/conteudo/projetos" },
  segmentos: { model: "segment", path: "/admin/conteudo/segmentos" },
  artigos: { model: "article", path: "/admin/conteudo/artigos" }
};

const FIELDS = {
  product: ["slug", "code", "name", "category", "description", "image", "pdf", "pdfPage", "datasheetUrl", "order", "published"],
  category: ["slug", "name", "parentId", "order"],
  catalog: ["slug", "title", "pdf", "image", "order", "published"],
  project: ["slug", "name", "category", "photo", "text", "illustrative", "order", "published"],
  segment: ["slug", "title", "description", "photo", "href", "order", "published"],
  article: ["slug", "label", "title", "description", "cover", "publishedAt", "sourceLabel", "sourceHref", "order", "published"]
};

const INT_FIELDS = new Set(["order", "pdfPage"]);
const BOOL_FIELDS = new Set(["published", "illustrative"]);
const DATE_FIELDS = new Set(["publishedAt"]);

// Listas de fotos, vídeos e dados técnicos do produto. No update elas são
// recriadas por inteiro (os registros antigos são apagados).
function lines(form, key) {
  return Array.from(form.getAll(key)).map((v) => String(v).trim());
}

function productRelations(form, updating) {
  const images = lines(form, "images").filter(Boolean);
  const videoUrls = lines(form, "videoUrls");
  const videoTitles = lines(form, "videoTitles");
  const specTitles = lines(form, "specTitles");
  const specValues = lines(form, "specValues");

  const videos = videoUrls
    .map((url, i) => ({ url, title: videoTitles[i] || null, order: i }))
    .filter((v) => v.url);
  const specs = specTitles
    .map((title, i) => ({ title, value: specValues[i] || "", order: i }))
    .filter((s) => s.title);

  const relate = (rows) => updating ? { deleteMany: {}, create: rows } : { create: rows };
  return {
    images: relate(images.map((url, order) => ({ url, order }))),
    videos: relate(videos),
    specs: relate(specs)
  };
}

function parseContent(model, form) {
  const data = {};
  for (const field of FIELDS[model]) {
    if (field === "paragraphs") continue;
    if (INT_FIELDS.has(field)) data[field] = int(form, field);
    else if (BOOL_FIELDS.has(field)) data[field] = bool(form, field);
    else if (DATE_FIELDS.has(field)) { const v = str(form, field); data[field] = v ? new Date(v) : new Date(); }
    else data[field] = str(form, field) || null;
  }
  if (model === "article") {
    data.paragraphs = str(form, "paragraphs").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  }
  return data;
}

export async function saveContent(kind, prev, form) {
  await requireUser();
  const entry = CONTENT[kind];
  if (!entry) return { error: "Tipo de conteúdo inválido." };
  const { model } = entry;
  const id = str(form, "id");
  const data = parseContent(model, form);
  if (!data.slug) return { error: "O identificador (slug) é obrigatório." };
  if (model === "article" && (!data.paragraphs || data.paragraphs.length === 0)) {
    return { error: "Escreva ao menos um parágrafo." };
  }

  if (model === "product") {
    // Aceita "/app/uploads/..." colado, mas guarda a URL pública "/uploads/...".
    const fix = (url) => (url && url.startsWith("/app/uploads/") ? url.slice(4) : url);
    data.image = fix(data.image);
    data.datasheetUrl = fix(data.datasheetUrl);
    Object.assign(data, productRelations(form, Boolean(id)));
    const categoryIds = form.getAll("categoryIds").map(String).filter(Boolean);
    data.categories = id
      ? { set: categoryIds.map((cid) => ({ id: cid })) }
      : { connect: categoryIds.map((cid) => ({ id: cid })) };
  }
  if (model === "article") {
    const fix = (url) => (url && url.startsWith("/app/uploads/") ? url.slice(4) : url);
    data.cover = fix(data.cover);
    const relate = (rows) => id ? { deleteMany: {}, create: rows } : { create: rows };
    const images = lines(form, "images").filter(Boolean).map((url, order) => ({ url: fix(url), order }));
    const videoUrls = lines(form, "videoUrls");
    const videoTitles = lines(form, "videoTitles");
    const videos = videoUrls.map((url, i) => ({ url, title: videoTitles[i] || null, order: i })).filter((v) => v.url);
    data.images = relate(images);
    data.videos = relate(videos);
    const categoryIds = form.getAll("categoryIds").map(String).filter(Boolean);
    data.categories = id
      ? { set: categoryIds.map((cid) => ({ id: cid })) }
      : { connect: categoryIds.map((cid) => ({ id: cid })) };
  }
  if (model === "category" && data.parentId === id) data.parentId = null;

  try {
    if (id) await prisma[model].update({ where: { id }, data });
    else await prisma[model].create({ data });
  } catch (error) {
    if (error?.code === "P2002") return { error: "Já existe um item com este identificador." };
    if (error?.code === "P2025") return { error: "Item não encontrado." };
    throw error;
  }
  revalidatePath(entry.path);
  revalidatePath("/");
  return { ok: "Conteúdo salvo." };
}

const UPLOAD_TYPES = {
  "image/webp": ".webp",
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/gif": ".gif",
  "application/pdf": ".pdf"
};
const MAX_UPLOAD = 15 * 1024 * 1024; // 15 MB

// Recebe um ou mais arquivos e devolve as URLs públicas em /uploads.
export async function uploadFiles(_prev, form) {
  await requireUser();
  const files = form.getAll("files").filter((f) => f && typeof f === "object" && f.size > 0);
  if (!files.length) return { error: "Selecione ao menos um arquivo." };

  const dir = path.join(process.cwd(), "uploads");
  await mkdir(dir, { recursive: true });
  const urls = [];

  for (const file of files) {
    const ext = UPLOAD_TYPES[file.type];
    if (!ext) return { error: `Tipo não aceito: ${file.name}. Use WebP, PNG, JPG, GIF ou PDF.` };
    if (file.size > MAX_UPLOAD) return { error: `Arquivo muito grande: ${file.name} (máximo 15 MB).` };
    const name = `${randomUUID()}${ext}`;
    await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
    urls.push(`/uploads/${name}`);
  }
  return { ok: `${urls.length} arquivo(s) enviado(s).`, urls };
}

// Parser de CSV simples com suporte a aspas e vírgula dentro de campos.
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((c) => c.trim())) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((c) => c.trim())) rows.push(row);
  return rows;
}

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

// Colunas aceitas na planilha (nome amigável → campo).
const IMPORT_COLUMNS = {
  "slug": "slug",
  "codigo": "code",
  "codigo do produto": "code",
  "nome": "name",
  "categoria": "category",
  "descricao": "description",
  "imagem": "image",
  "pdf": "pdf",
  "pagina pdf": "pdfPage",
  "datasheet": "datasheetUrl",
  "datasheet url": "datasheetUrl",
  "ordem": "order",
  "publicado": "published",
  "fotos": "images",
  "imagens": "images",
  "videos": "videos",
  "dados tecnicos": "specs"
};

export async function importProducts(_prev, form) {
  await requireUser();
  const file = form.get("file");
  if (!file || typeof file !== "object" || !file.size) return { error: "Selecione o arquivo CSV exportado do Excel." };

  const text = await file.text();
  const rows = parseCsv(text);
  if (rows.length < 2) return { error: "A planilha precisa de um cabeçalho e ao menos uma linha." };

  const header = rows[0].map((h) => IMPORT_COLUMNS[norm(h)] || null);
  if (!header.includes("name")) return { error: 'A primeira linha deve ter os títulos das colunas, incluindo "Nome".' };

  // Listas dentro de uma célula: itens separados por ";" e, dados técnicos, "titulo=valor".
  const splitList = (v) => (v || "").split(";").map((s) => s.trim()).filter(Boolean);

  let count = 0;
  const errors = [];
  for (let r = 1; r < rows.length; r++) {
    const record = {};
    header.forEach((key, i) => { if (key) record[key] = (rows[r][i] || "").trim(); });
    if (!record.name) continue;

    const slug = record.slug || norm(record.name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const images = splitList(record.images);
    const videos = splitList(record.videos);
    const specs = splitList(record.specs).map((pair, order) => {
      const [title, ...rest] = pair.split("=");
      return { title: title.trim(), value: rest.join("=").trim(), order };
    }).filter((s) => s.title);

    const data = {
      slug,
      code: record.code || null,
      name: record.name,
      category: record.category || "Geral",
      description: record.description || "",
      image: record.image || null,
      pdf: record.pdf || null,
      pdfPage: record.pdfPage ? parseInt(record.pdfPage, 10) || null : null,
      datasheetUrl: record.datasheetUrl || null,
      order: record.order ? parseInt(record.order, 10) || 0 : r,
      published: record.published ? !/^(nao|não|false|0)$/i.test(record.published) : true
    };

    try {
      await prisma.product.upsert({
        where: { slug },
        update: {
          ...data,
          images: { deleteMany: {}, create: images.map((url, order) => ({ url, order })) },
          videos: { deleteMany: {}, create: videos.map((url, order) => ({ url, order })) },
          specs: { deleteMany: {}, create: specs }
        },
        create: {
          ...data,
          images: { create: images.map((url, order) => ({ url, order })) },
          videos: { create: videos.map((url, order) => ({ url, order })) },
          specs: { create: specs }
        }
      });
      count++;
    } catch {
      errors.push(`Linha ${r + 1}: ${record.name}`);
    }
  }

  revalidatePath("/admin/conteudo/produtos");
  revalidatePath("/");
  if (!count) return { error: "Nenhum produto importado." };
  return { ok: `${count} produto(s) importado(s).${errors.length ? ` Falhas: ${errors.join(", ")}.` : ""}` };
}

export async function deleteContent(kind, form) {
  await requireUser();
  const entry = CONTENT[kind];
  if (!entry) return;
  const id = String(form.get("id"));
  await prisma[entry.model].delete({ where: { id } });
  revalidatePath(entry.path);
  revalidatePath("/");
}

"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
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
  catalogos: { model: "catalog", path: "/admin/conteudo/catalogos" },
  projetos: { model: "project", path: "/admin/conteudo/projetos" },
  segmentos: { model: "segment", path: "/admin/conteudo/segmentos" },
  artigos: { model: "article", path: "/admin/conteudo/artigos" }
};

const FIELDS = {
  product: ["slug", "name", "category", "description", "image", "pdf", "pdfPage", "order", "published"],
  catalog: ["slug", "title", "pdf", "image", "order", "published"],
  project: ["slug", "name", "category", "photo", "text", "illustrative", "order", "published"],
  segment: ["slug", "title", "description", "photo", "href", "order", "published"],
  article: ["slug", "label", "title", "description", "sourceLabel", "sourceHref", "order", "published"]
};

const INT_FIELDS = new Set(["order", "pdfPage"]);
const BOOL_FIELDS = new Set(["published", "illustrative"]);

function parseContent(model, form) {
  const data = {};
  for (const field of FIELDS[model]) {
    if (field === "paragraphs") continue;
    if (INT_FIELDS.has(field)) data[field] = int(form, field);
    else if (BOOL_FIELDS.has(field)) data[field] = bool(form, field);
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

export async function deleteContent(kind, form) {
  await requireUser();
  const entry = CONTENT[kind];
  if (!entry) return;
  const id = String(form.get("id"));
  await prisma[entry.model].delete({ where: { id } });
  revalidatePath(entry.path);
  revalidatePath("/");
}

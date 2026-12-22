import { readFile } from "node:fs/promises";
import path from "node:path";

// Serve os arquivos enviados pelo painel (gravados em <cwd>/uploads).
export const dynamic = "force-dynamic";

const TYPES = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf"
};

export async function GET(_request, { params }) {
  const { path: segments } = await params;
  if (!segments?.length) return new Response("Não encontrado", { status: 404 });

  // Tolera URLs salvas com o caminho do disco na frente (/app/uploads/...).
  const clean = segments[0] === "app" && segments[1] === "uploads" ? segments.slice(2) : segments;
  const root = path.join(process.cwd(), "uploads");
  const file = path.resolve(root, ...clean);
  // Impede sair da pasta de uploads com "..".
  if (!file.startsWith(root + path.sep)) return new Response("Não encontrado", { status: 404 });

  try {
    const data = await readFile(file);
    const type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";
    return new Response(data, {
      headers: { "Content-Type": type, "Cache-Control": "public, max-age=3600" }
    });
  } catch {
    return new Response("Não encontrado", { status: 404 });
  }
}

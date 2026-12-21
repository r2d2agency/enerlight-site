// Teste: copia prisma + dependências transitivas para /tmp/ptest/node_modules
const fs = require("fs");
const path = require("path");

const src = path.resolve("node_modules");
const dst = "/tmp/ptest/node_modules";
const seen = new Set();
const queue = ["prisma"];

while (queue.length) {
  const name = queue.shift();
  if (seen.has(name)) continue;
  seen.add(name);
  const from = path.join(src, ...name.split("/"));
  const to = path.join(dst, ...name.split("/"));
  if (!fs.existsSync(from)) { console.log("faltando:", name); continue; }
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.cpSync(from, to, { recursive: true, dereference: true });
  const pkg = JSON.parse(fs.readFileSync(path.join(from, "package.json"), "utf8"));
  for (const dep of Object.keys(pkg.dependencies || {})) queue.push(dep);
}
console.log("copiados:", [...seen].join(", "));

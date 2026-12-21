import Link from "next/link";
import { getCurrentUser } from "../../lib/auth";
import { logoutAction } from "./actions";

const nav = [
  { href: "/admin", label: "Visão geral" },
  { href: "/admin/usuarios", label: "Usuários" },
  { href: "/admin/conteudo/produtos", label: "Produtos" },
  { href: "/admin/conteudo/categorias", label: "Categorias" },
  { href: "/admin/conteudo/catalogos", label: "Catálogos" },
  { href: "/admin/conteudo/projetos", label: "Projetos" },
  { href: "/admin/conteudo/segmentos", label: "Segmentos" },
  { href: "/admin/conteudo/artigos", label: "Artigos" }
];

export async function AdminShell({ children }) {
  const user = await getCurrentUser();
  // Sem sessão (ex.: página de login) o conteúdo é exibido sem o menu lateral.
  if (!user) return children;

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Link className="admin-brand" href="/admin"><img src="/images/logo.webp" alt="" width="120" height="30" /><span>Painel</span></Link>
        <nav className="admin-menu" aria-label="Menu do painel">
          {nav.map((item) => <Link key={item.href} className="admin-menu-link" href={item.href}>{item.label}</Link>)}
        </nav>
        <span className="spacer" />
        <span className="who">{user.name} · {user.role === "ADMIN" ? "Administrador" : "Editor"}</span>
        <form action={logoutAction}><button className="logout" type="submit">Sair</button></form>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}

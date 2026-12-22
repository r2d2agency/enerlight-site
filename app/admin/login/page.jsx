import { redirect } from "next/navigation";
import { getSession } from "../../../lib/auth";
import { LoginForm } from "./login-form";

export const metadata = { title: "Entrar | Painel Enerlight", robots: { index: false } };

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  return (
    <div className="admin-login">
      <div className="admin-card admin-login-card">
        <div className="admin-login-head">
          <img src="/images/logo.webp" alt="Enerlight Soluções em Iluminação" width="200" height="50" />
        </div>
        <div className="admin-login-body">
          <h1>Painel administrativo</h1>
          <p className="sub">Entre com seu usuário para administrar o conteúdo do site.</p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}

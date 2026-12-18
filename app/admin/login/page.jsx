import { redirect } from "next/navigation";
import { getSession } from "../../../lib/auth";
import { LoginForm } from "./login-form";

export const metadata = { title: "Entrar | Painel Enerlight", robots: { index: false } };

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  return (
    <div className="admin-login">
      <div className="admin-card">
        <h1>Painel Enerlight</h1>
        <p className="sub">Entre com seu usuário para administrar o conteúdo do site.</p>
        <LoginForm />
      </div>
    </div>
  );
}

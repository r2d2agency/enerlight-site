import { redirect } from "next/navigation";
import { prisma } from "../../../lib/db";
import { getCurrentUser } from "../../../lib/auth";
import { deleteUser } from "../actions";
import { UserForm } from "./user-form";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const me = await getCurrentUser();
  if (!me || me.role !== "ADMIN") redirect("/admin");

  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <>
      <h1>Usuários</h1>
      <p className="lead">Crie usuários, redefina senhas e defina quem é administrador.</p>

      <div className="admin-card admin-editor">
        <h2>Novo usuário</h2>
        <UserForm />
      </div>

      <table className="admin-table">
        <thead>
          <tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Status</th><th>Ações</th></tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td><span className={`admin-pill ${user.role === "ADMIN" ? "admin-pill--admin" : ""}`}>{user.role === "ADMIN" ? "Administrador" : "Editor"}</span></td>
              <td><span className={`admin-pill ${user.active ? "admin-pill--on" : "admin-pill--off"}`}>{user.active ? "Ativo" : "Inativo"}</span></td>
              <td>
                <div className="admin-row-actions">
                  <UserForm user={user} trigger="Editar" />
                  {user.id !== me.id && (
                    <form action={deleteUser}>
                      <input type="hidden" name="id" value={user.id} />
                      <button className="admin-btn admin-btn--danger" type="submit">Excluir</button>
                    </form>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { saveUser } from "../actions";

// Com `user`, vira o formulário de edição aberto por um botão (dialog nativo).
export function UserForm({ user, trigger }) {
  const [state, action, pending] = useActionState(saveUser, {});
  const dialog = useRef(null);
  const editing = Boolean(user);

  useEffect(() => {
    if (state?.ok && dialog.current?.open) dialog.current.close();
  }, [state]);

  const fields = (
    <form action={action}>
      {user && <input type="hidden" name="id" value={user.id} />}
      {state?.error && <p className="admin-msg admin-msg--error" role="alert">{state.error}</p>}
      {state?.ok && <p className="admin-msg admin-msg--ok">{state.ok}</p>}
      <div className="admin-field">
        <label htmlFor={`name-${user?.id || "new"}`}>Nome</label>
        <input id={`name-${user?.id || "new"}`} name="name" defaultValue={user?.name || ""} required />
      </div>
      <div className="admin-field">
        <label htmlFor={`email-${user?.id || "new"}`}>E-mail</label>
        <input id={`email-${user?.id || "new"}`} name="email" type="email" defaultValue={user?.email || ""} required />
      </div>
      <div className="admin-field">
        <label htmlFor={`password-${user?.id || "new"}`}>{editing ? "Nova senha (deixe vazio para manter)" : "Senha inicial"}</label>
        <input id={`password-${user?.id || "new"}`} name="password" type="password" autoComplete="new-password" minLength={editing ? 0 : 8} required={!editing} />
        <span className="hint">Mínimo de 8 caracteres.</span>
      </div>
      <div className="admin-field">
        <label htmlFor={`role-${user?.id || "new"}`}>Perfil</label>
        <select id={`role-${user?.id || "new"}`} name="role" defaultValue={user?.role || "EDITOR"}>
          <option value="EDITOR">Editor</option>
          <option value="ADMIN">Administrador</option>
        </select>
      </div>
      <label className="admin-check">
        <input type="checkbox" name="active" defaultChecked={user ? user.active : true} /> Ativo (pode entrar no painel)
      </label>
      <button className="admin-btn" type="submit" disabled={pending}>{pending ? "Salvando…" : editing ? "Salvar alterações" : "Criar usuário"}</button>
    </form>
  );

  if (!editing) return fields;

  return (
    <>
      <button className="admin-btn admin-btn--ghost" type="button" onClick={() => dialog.current?.showModal()}>{trigger || "Editar"}</button>
      <dialog ref={dialog} className="admin-dialog">
        <div className="admin-card">
          <h2 style={{ marginTop: 0 }}>Editar {user.name}</h2>
          {fields}
          <button className="admin-btn admin-btn--ghost" type="button" onClick={() => dialog.current?.close()} style={{ marginTop: 10 }}>Fechar</button>
        </div>
      </dialog>
    </>
  );
}

"use client";

import { useActionState, useEffect, useRef } from "react";
import { saveContent } from "../../actions";

// Formulário de um item de conteúdo. Sem `item`, cria; com `item`, edita num dialog.
export function ContentForm({ kind, fields, item, trigger }) {
  const action = saveContent.bind(null, kind);
  const [state, formAction, pending] = useActionState(action, {});
  const dialog = useRef(null);
  const editing = Boolean(item);

  useEffect(() => {
    if (state?.ok && dialog.current?.open) dialog.current.close();
  }, [state]);

  function value(field) {
    if (!item) return field.type === "checkbox" ? field.name === "published" : "";
    const raw = item[field.name];
    if (field.type === "checkbox") return Boolean(raw);
    if (field.name === "paragraphs") return Array.isArray(raw) ? raw.join("\n\n") : "";
    return raw ?? "";
  }

  const form = (
    <form action={formAction}>
      {item && <input type="hidden" name="id" value={item.id} />}
      {state?.error && <p className="admin-msg admin-msg--error" role="alert">{state.error}</p>}
      {state?.ok && <p className="admin-msg admin-msg--ok">{state.ok}</p>}
      {fields.map((field) => {
        const id = `${kind}-${field.name}-${item?.id || "new"}`;
        if (field.type === "checkbox") {
          return (
            <label className="admin-check" key={field.name} htmlFor={id}>
              <input id={id} type="checkbox" name={field.name} defaultChecked={value(field)} />
              {field.label}
            </label>
          );
        }
        return (
          <div className={`admin-field ${field.full ? "full" : ""}`} key={field.name}>
            <label htmlFor={id}>{field.label}</label>
            {field.type === "textarea"
              ? <textarea id={id} name={field.name} defaultValue={value(field)} />
              : <input id={id} name={field.name} type={field.type === "number" ? "number" : "text"} defaultValue={value(field)} required={field.required} />}
            {field.hint && <span className="hint">{field.hint}</span>}
          </div>
        );
      })}
      <div className="actions">
        <button className="admin-btn" type="submit" disabled={pending}>{pending ? "Salvando…" : editing ? "Salvar alterações" : "Adicionar"}</button>
        {editing && <button className="admin-btn admin-btn--ghost" type="button" onClick={() => dialog.current?.close()}>Fechar</button>}
      </div>
    </form>
  );

  if (!editing) return form;

  return (
    <>
      <button className="admin-btn admin-btn--ghost" type="button" onClick={() => dialog.current?.showModal()}>{trigger || "Editar"}</button>
      <dialog ref={dialog} className="admin-dialog">
        <div className="admin-card">
          <h2 style={{ marginTop: 0 }}>Editar item</h2>
          {form}
        </div>
      </dialog>
    </>
  );
}

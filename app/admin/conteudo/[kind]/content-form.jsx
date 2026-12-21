"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { saveContent, uploadFiles } from "../../actions";

// Formulário de um item de conteúdo. Sem `item`, cria; com `item`, edita num dialog.
export function ContentForm({ kind, fields, item, trigger, categories = [] }) {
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
        if (field.type === "images") return <ImagesField key={field.name} item={item} />;
        if (field.type === "videos") return <VideosField key={field.name} item={item} />;
        if (field.type === "specs") return <SpecsField key={field.name} item={item} />;
        const id = `${kind}-${field.name}-${item?.id || "new"}`;
        if (field.type === "categories") {
          const selected = new Set(item?.categories?.map((c) => c.id) || []);
          return (
            <fieldset className="admin-field full admin-fieldset" key={field.name}>
              <legend>{field.label}</legend>
              <span className="hint">Um produto pode estar em mais de uma categoria.</span>
              {categories.length === 0 && <span className="hint">Cadastre categorias em Conteúdo → Categorias.</span>}
              <div className="admin-categories">
                {categories.map((c) => <label className="admin-check" key={c.id}>
                  <input type="checkbox" name="categoryIds" value={c.id} defaultChecked={selected.has(c.id)} /> {c.name}
                </label>)}
              </div>
            </fieldset>
          );
        }
        if (field.type === "select") {
          const options = categories.map((c) => [c.id, c.name]);
          return (
            <div className="admin-field" key={field.name}>
              <label htmlFor={id}>{field.label}</label>
              <select id={id} name={field.name} defaultValue={item?.[field.name] || ""}>
                <option value="">— nenhuma —</option>
                {options.filter(([v]) => v !== item?.id).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
              </select>
              {field.hint && <span className="hint">{field.hint}</span>}
            </div>
          );
        }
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
            {field.type === "file" && <FileUpload target={field.name} accept={field.accept} />}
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
      <dialog ref={dialog} className="admin-dialog admin-dialog--wide">
        <div className="admin-card">
          <h2 style={{ marginTop: 0 }}>Editar item</h2>
          {form}
        </div>
      </dialog>
    </>
  );
}

// Envia arquivos e mostra a URL gerada para copiar no campo acima.
function FileUpload({ accept }) {
  const [state, action, pending] = useActionState(uploadFiles, {});

  return (
    <div style={{ marginTop: 6 }}>
      <form action={action} encType="multipart/form-data" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <input name="files" type="file" accept={accept || "image/*,application/pdf"} multiple />
        <button className="admin-btn admin-btn--ghost" type="submit" disabled={pending}>{pending ? "Enviando…" : "Enviar"}</button>
      </form>
      {state?.error && <p className="admin-msg admin-msg--error" role="alert">{state.error}</p>}
      {state?.urls && <div className="hint">Enviado: {state.urls.join(", ")}</div>}
    </div>
  );
}

// Miniaturas das fotos já salvas, com remoção.
function ImagesField({ item }) {
  const [list, setList] = useState(item?.images?.map((i) => i.url) || []);
  return (
    <fieldset className="admin-field full admin-fieldset">
      <legend>Fotos do produto</legend>
      <span className="hint">Primeira foto é a principal. Cole URLs em /uploads ou links externos.</span>
      {list.map((url, i) => (
        <div className="admin-repeat" key={`${url}-${i}`}>
          <img src={url} alt="" className="admin-thumb" />
          <input name="images" defaultValue={url} aria-label={`Foto ${i + 1}`} />
          <button className="admin-btn admin-btn--danger" type="button" onClick={() => setList(list.filter((_, j) => j !== i))}>Remover</button>
        </div>
      ))}
      <div className="admin-repeat">
        <input name="images" placeholder="/uploads/arquivo.webp" aria-label="Nova foto" />
      </div>
      <FileUpload accept="image/*" />
    </fieldset>
  );
}

// Vídeos: URL do YouTube + título opcional.
function VideosField({ item }) {
  const rows = item?.videos?.length ? item.videos : [{ url: "", title: "" }];
  const [list, setList] = useState(rows);
  return (
    <fieldset className="admin-field full admin-fieldset">
      <legend>Vídeos (YouTube)</legend>
      {list.map((video, i) => (
        <div className="admin-repeat" key={i}>
          <input name="videoUrls" defaultValue={video.url} placeholder="https://youtube.com/watch?v=..." aria-label={`Vídeo ${i + 1}`} />
          <input name="videoTitles" defaultValue={video.title || ""} placeholder="Título (opcional)" aria-label={`Título do vídeo ${i + 1}`} />
          <button className="admin-btn admin-btn--danger" type="button" onClick={() => setList(list.filter((_, j) => j !== i))}>Remover</button>
        </div>
      ))}
      <button className="admin-btn admin-btn--ghost" type="button" onClick={() => setList([...list, { url: "", title: "" }])}>+ Vídeo</button>
    </fieldset>
  );
}

// Dados técnicos: título + descrição, um por linha.
function SpecsField({ item }) {
  const rows = item?.specs?.length ? item.specs : [{ title: "", value: "" }];
  const [list, setList] = useState(rows);
  return (
    <fieldset className="admin-field full admin-fieldset">
      <legend>Dados técnicos</legend>
      {list.map((spec, i) => (
        <div className="admin-repeat" key={i}>
          <input name="specTitles" defaultValue={spec.title} placeholder="Potência" aria-label={`Título ${i + 1}`} />
          <input name="specValues" defaultValue={spec.value} placeholder="100 W" aria-label={`Valor ${i + 1}`} />
          <button className="admin-btn admin-btn--danger" type="button" onClick={() => setList(list.filter((_, j) => j !== i))}>Remover</button>
        </div>
      ))}
      <button className="admin-btn admin-btn--ghost" type="button" onClick={() => setList([...list, { title: "", value: "" }])}>+ Dado técnico</button>
    </fieldset>
  );
}

// Uploader que preenche o campo de texto irmão com a URL enviada.
function UploadInline() {
  const [state, action, pending] = useActionState(uploadFiles, {});
  const input = useRef(null);
  useEffect(() => {
    if (state?.urls && input.current) input.current.value = state.urls.join("; ");
  }, [state]);
  return (
    <form action={action} encType="multipart/form-data" style={{ display: "flex", gap: 6, alignItems: "center" }}>
      <input name="files" type="file" accept="image/*,application/pdf" multiple />
      <button className="admin-btn admin-btn--ghost" type="submit" disabled={pending}>{pending ? "…" : "Enviar"}</button>
      <input ref={input} type="hidden" />
      {state?.error && <span className="hint" style={{ color: "var(--admin-danger)" }}>{state.error}</span>}
    </form>
  );
}

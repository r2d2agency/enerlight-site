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
        if (field.type === "image") return <UploadableField key={field.name} field={field} initial={value(field)} accept="image/*" />;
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
              : <input id={id} name={field.name} type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"} defaultValue={field.type === "date" && item?.[field.name] ? new Date(item[field.name]).toISOString().slice(0, 10) : value(field)} required={field.required} />}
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
      <dialog ref={dialog} className="admin-dialog admin-dialog--wide">
        <div className="admin-card">
          <h2 style={{ marginTop: 0 }}>Editar item</h2>
          {form}
        </div>
      </dialog>
    </>
  );
}

// Envia arquivos chamando a action diretamente (sem form aninhado) e devolve as URLs.
function FileUpload({ accept, onUploaded }) {
  const [state, setState] = useState({});
  const [busy, setBusy] = useState(false);

  async function handle(event) {
    const files = event.target.files;
    if (!files?.length) return;
    const data = new FormData();
    for (const file of files) data.append("files", file);
    setBusy(true);
    const result = await uploadFiles({}, data);
    setBusy(false);
    setState(result);
    if (result.urls) onUploaded(result.urls);
    event.target.value = "";
  }

  return (
    <div style={{ marginTop: 6 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <input type="file" accept={accept} multiple onChange={handle} disabled={busy} />
        {busy && <span className="hint">Enviando…</span>}
      </div>
      {state.error && <p className="admin-msg admin-msg--error" role="alert">{state.error}</p>}
    </div>
  );
}

// Campo de texto (URL) com upload ao lado: a URL enviada preenche o campo.
function UploadableField({ field, initial, accept }) {
  const [value, setValue] = useState(initial || "");
  return (
    <div className={`admin-field ${field.full ? "full" : ""}`}>
      <label htmlFor={`upload-${field.name}`}>{field.label}</label>
      <input id={`upload-${field.name}`} name={field.name} value={value} onChange={(e) => setValue(e.target.value)} />
      {field.hint && <span className="hint">{field.hint}</span>}
      <FileUpload accept={accept} onUploaded={(urls) => setValue(urls[0])} />
      {value && accept === "image/*" && <img src={value} alt="" className="admin-thumb" style={{ marginTop: 8, width: 96, height: 72 }} />}
    </div>
  );
}

// Fotos do produto (galeria do modal).
function ImagesField({ item }) {
  const [list, setList] = useState(item?.images?.map((i) => i.url) || []);
  const [draft, setDraft] = useState("");
  return (
    <fieldset className="admin-field full admin-fieldset">
      <legend>Fotos do produto</legend>
      <span className="hint">A imagem de destaque é o campo "Imagem de destaque". Estas fotos aparecem na galeria do modal.</span>
      {list.map((url, i) => (
        <div className="admin-repeat" key={`${url}-${i}`}>
          <img src={url} alt="" className="admin-thumb" />
          <input type="hidden" name="images" value={url} />
          <span className="hint" style={{ flex: 1, wordBreak: "break-all" }}>{url}</span>
          <button className="admin-btn admin-btn--danger" type="button" onClick={() => setList(list.filter((_, j) => j !== i))}>Remover</button>
        </div>
      ))}
      <FileUpload accept="image/*" onUploaded={(urls) => setList((current) => [...current, ...urls])} />
      <div className="admin-repeat" style={{ marginTop: 8 }}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ou cole uma URL externa" aria-label="Nova foto por URL" />
        <button className="admin-btn admin-btn--ghost" type="button" disabled={!draft.trim()} onClick={() => { setList([...list, draft.trim()]); setDraft(""); }}>Adicionar</button>
      </div>
    </fieldset>
  );
}

// Vídeos: URL do YouTube + título opcional.
function VideosField({ item }) {
  const [list, setList] = useState(item?.videos?.length ? item.videos.map((v) => ({ url: v.url, title: v.title || "" })) : [{ url: "", title: "" }]);
  const update = (i, key, val) => setList(list.map((v, j) => j === i ? { ...v, [key]: val } : v));
  return (
    <fieldset className="admin-field full admin-fieldset">
      <legend>Vídeos (YouTube)</legend>
      {list.map((video, i) => (
        <div className="admin-repeat" key={i}>
          <input name="videoUrls" value={video.url} onChange={(e) => update(i, "url", e.target.value)} placeholder="https://youtube.com/watch?v=..." aria-label={`Vídeo ${i + 1}`} />
          <input name="videoTitles" value={video.title} onChange={(e) => update(i, "title", e.target.value)} placeholder="Título (opcional)" aria-label={`Título do vídeo ${i + 1}`} />
          <button className="admin-btn admin-btn--danger" type="button" onClick={() => setList(list.filter((_, j) => j !== i))}>Remover</button>
        </div>
      ))}
      <button className="admin-btn admin-btn--ghost" type="button" onClick={() => setList([...list, { url: "", title: "" }])}>+ Vídeo</button>
    </fieldset>
  );
}

// Dados técnicos: título + descrição, um por linha.
function SpecsField({ item }) {
  const [list, setList] = useState(item?.specs?.length ? item.specs.map((s) => ({ title: s.title, value: s.value })) : [{ title: "", value: "" }]);
  const update = (i, key, val) => setList(list.map((s, j) => j === i ? { ...s, [key]: val } : s));
  return (
    <fieldset className="admin-field full admin-fieldset">
      <legend>Dados técnicos</legend>
      {list.map((spec, i) => (
        <div className="admin-repeat" key={i}>
          <input name="specTitles" value={spec.title} onChange={(e) => update(i, "title", e.target.value)} placeholder="Potência" aria-label={`Título ${i + 1}`} />
          <input name="specValues" value={spec.value} onChange={(e) => update(i, "value", e.target.value)} placeholder="100 W" aria-label={`Valor ${i + 1}`} />
          <button className="admin-btn admin-btn--danger" type="button" onClick={() => setList(list.filter((_, j) => j !== i))}>Remover</button>
        </div>
      ))}
      <button className="admin-btn admin-btn--ghost" type="button" onClick={() => setList([...list, { title: "", value: "" }])}>+ Dado técnico</button>
    </fieldset>
  );
}

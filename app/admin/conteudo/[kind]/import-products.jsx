"use client";

import { useActionState } from "react";
import { importProducts } from "../../actions";

export function ImportProducts() {
  const [state, action, pending] = useActionState(importProducts, {});
  return (
    <div className="admin-card admin-editor">
      <h2>Importar planilha</h2>
      <p className="hint" style={{ marginTop: 0 }}>
        Salve a planilha do Excel como <strong>CSV</strong> e envie aqui. Primeira linha com os títulos das colunas:
        Nome, Slug, Código, Categoria, Descrição, Imagem, PDF, Página PDF, Datasheet, Ordem, Publicado,
        Fotos (separadas por ;), Vídeos (URLs do YouTube separadas por ;), Dados técnicos (titulo=valor separados por ;).
        Produtos com o mesmo Slug são atualizados.
      </p>
      <form action={action}>
        {state?.error && <p className="admin-msg admin-msg--error" role="alert">{state.error}</p>}
        {state?.ok && <p className="admin-msg admin-msg--ok">{state.ok}</p>}
        <div className="admin-field">
          <label htmlFor="import-file">Arquivo CSV</label>
          <input id="import-file" name="file" type="file" accept=".csv,text/csv" required />
        </div>
        <button className="admin-btn admin-btn--yellow" type="submit" disabled={pending}>{pending ? "Importando…" : "Importar"}</button>
      </form>
    </div>
  );
}

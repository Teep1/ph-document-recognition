import { DocumentToolbar } from "@powerhousedao/design-system/connect";
import { useEditorFileDrop } from "@powerhousedao/reactor-browser";
import { generateId } from "document-model";
import { useEffect, useRef, useState } from "react";
import {
  actions,
  useSelectedDataExtractionDocument,
} from "document-models/data-extraction";
import type {
  ExtractionColumn,
  ExtractionRow,
} from "document-models/data-extraction";
import { MODEL_PRESETS, recognize, TEMPLATES } from "recognition";
import { fileBytesStore } from "./lib/file-store.js";
import { getApiKey, setApiKey } from "./lib/session.js";
import { confidenceColor, downloadCsv, humanize, toCsv } from "./lib/table.js";

const ACCEPT = [".png", ".jpg", ".jpeg", ".webp", ".pdf"];

export default function Editor() {
  const [document, dispatch] = useSelectedDataExtractionDocument();
  const state = document.state.global;

  const recommended =
    MODEL_PRESETS.find((m) => m.recommended) ?? MODEL_PRESETS[0];
  const [apiKey, setKey] = useState(getApiKey());
  const [model, setModel] = useState(recommended.id);
  const [notice, setNotice] = useState<string | null>(null);
  const [progress, setProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const [selectedRow, setSelectedRow] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const template =
    TEMPLATES.find((t) => t.id === state.documentType) ?? TEMPLATES[0];

  // Preview of the currently selected row's source document (in-memory only).
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewIsPdf, setPreviewIsPdf] = useState(false);
  useEffect(() => {
    if (!selectedRow) {
      setPreviewUrl(null);
      return;
    }
    const file = fileBytesStore.get(selectedRow);
    if (!file) {
      setPreviewUrl(null);
      setPreviewIsPdf(false);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setPreviewIsPdf(
      file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf"),
    );
    return () => URL.revokeObjectURL(url);
  }, [selectedRow]);

  function persistKey(value: string) {
    setKey(value);
    setApiKey(value);
  }

  function applyType(typeId: string) {
    dispatch(actions.setDocumentType({ documentType: typeId }));
    const t = TEMPLATES.find((x) => x.id === typeId);
    // Concrete types define fixed columns from their template; generic builds
    // columns dynamically from whatever the model extracts.
    dispatch(
      actions.setColumns({
        columns:
          t && t.fields.length > 0
            ? t.fields.map((k) => ({ key: k, label: humanize(k) }))
            : [],
      }),
    );
  }

  async function handleFiles(files: File[]) {
    const accepted = files.filter((f) =>
      ACCEPT.some((ext) => f.name.toLowerCase().endsWith(ext)),
    );
    if (accepted.length === 0) return;
    if (!apiKey) {
      setNotice("Set your OpenRouter API key before dropping documents.");
      return;
    }
    setNotice(null);
    setProgress({ done: 0, total: accepted.length });

    // The table's columns ARE the extraction schema. Extraction is locked to
    // them so documents of the same type yield aligned rows (no column
    // explosion). A fresh table with no columns yet (generic) is seeded from
    // the first document, then the rest of the batch is locked to that schema.
    let strictCols: { key: string; label?: string | null }[] =
      state.columns.map((c) => ({ key: c.key, label: c.label }));
    const seeded = new Set(strictCols.map((c) => c.key));

    for (const file of accepted) {
      const rowId = generateId();
      fileBytesStore.set(rowId, file);
      try {
        const result = await recognize({
          apiKey,
          model,
          files: [file],
          template,
          columns: strictCols,
        });
        if (strictCols.length === 0) {
          for (const field of result.fields) {
            if (!seeded.has(field.key)) {
              seeded.add(field.key);
              dispatch(
                actions.addColumn({
                  key: field.key,
                  label: field.label ?? humanize(field.key),
                }),
              );
            }
          }
          strictCols = result.fields.map((f) => ({
            key: f.key,
            label: f.label ?? humanize(f.key),
          }));
        }
        // Map only to the locked schema; ignore any stray keys the model added.
        const cells = strictCols.map((col) => {
          const f = result.fields.find((x) => x.key === col.key);
          return {
            columnKey: col.key,
            value: f?.value ?? null,
            confidence: f?.confidence ?? null,
          };
        });
        dispatch(
          actions.addRow({
            id: rowId,
            sourceName: file.name,
            model,
            extractedAt: new Date().toISOString(),
            rawResponse: result.raw,
            cells,
          }),
        );
      } catch (e) {
        dispatch(
          actions.addRow({
            id: rowId,
            sourceName: file.name,
            model,
            cells: [],
          }),
        );
        dispatch(
          actions.setRowError({
            rowId,
            error: e instanceof Error ? e.message : String(e),
          }),
        );
      }
      setProgress((p) => (p ? { ...p, done: p.done + 1 } : p));
    }
    setProgress(null);
  }

  const { dragProps, isDragOver } = useEditorFileDrop({
    accept: ACCEPT,
    onFiles: (files: File[]) => void handleFiles(files),
  });

  function cellValue(row: ExtractionRow, col: ExtractionColumn): string {
    return row.cells.find((c) => c.columnKey === col.key)?.value ?? "";
  }
  function cellConfidence(
    row: ExtractionRow,
    col: ExtractionColumn,
  ): number | null {
    return row.cells.find((c) => c.columnKey === col.key)?.confidence ?? null;
  }

  const approvedRows = state.rows.filter((r) => r.status === "APPROVED");

  function exportCsv(rows: readonly ExtractionRow[]) {
    if (rows.length === 0) {
      setNotice("No rows to export.");
      return;
    }
    const csv = toCsv(state.columns, rows);
    downloadCsv(state.name || state.documentType || "data-extraction", csv);
  }

  return (
    <div {...dragProps} className="de-editor">
      <DocumentToolbar />

      {isDragOver && (
        <div className="de-dropoverlay">
          <p>Drop documents — each becomes a reviewed row</p>
        </div>
      )}

      <style>{EDITOR_CSS}</style>

      <div className="de-body">
        <header className="de-header">
          <input
            className="de-title"
            type="text"
            defaultValue={state.name ?? ""}
            placeholder="Untitled table"
            onBlur={(e) => {
              if (e.target.value.trim() !== (state.name ?? "")) {
                dispatch(actions.setTableName({ name: e.target.value.trim() }));
              }
            }}
          />
          <span className="de-count">
            {state.rows.length} rows · {approvedRows.length} approved
          </span>
        </header>

        {/* Configuration */}
        <section className="de-card de-config">
          <label>
            <span>Document type</span>
            <select
              value={state.documentType ?? ""}
              onChange={(e) => applyType(e.target.value)}
            >
              <option value="" disabled>
                Choose a type…
              </option>
              {TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>OpenRouter API key</span>
            <input
              type="password"
              value={apiKey}
              placeholder="sk-or-..."
              onChange={(e) => persistKey(e.target.value)}
            />
          </label>
          <label>
            <span>Model</span>
            <input
              type="text"
              value={model}
              list="de-models"
              onChange={(e) => setModel(e.target.value)}
            />
            <datalist id="de-models">
              {MODEL_PRESETS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} — {m.note}
                </option>
              ))}
            </datalist>
          </label>
        </section>

        {/* Drop zone */}
        <section className="de-card">
          <div
            className="de-uploadzone"
            onClick={() => fileInput.current?.click()}
          >
            <input
              ref={fileInput}
              type="file"
              multiple
              accept={ACCEPT.join(",")}
              hidden
              onChange={(e) => {
                void handleFiles(Array.from(e.target.files ?? []));
                e.target.value = "";
              }}
            />
            {progress ? (
              <p>
                Recognising… {progress.done}/{progress.total}
              </p>
            ) : (
              <p>Drag &amp; drop documents, or click to add — one row each</p>
            )}
            <small>{ACCEPT.join("  ")}</small>
          </div>
          {notice && <p className="de-notice">{notice}</p>}
        </section>

        {/* Review grid + CSV */}
        {state.rows.length > 0 && (
          <section className="de-card">
            <div className="de-toolbar">
              <h3>Rows</h3>
              <div className="de-toolbar-actions">
                <button type="button" onClick={() => exportCsv(approvedRows)}>
                  Export approved CSV
                </button>
                <button type="button" onClick={() => exportCsv(state.rows)}>
                  Export all
                </button>
              </div>
            </div>

            <div className="de-tablewrap">
              <table className="de-table">
                <thead>
                  <tr>
                    <th>Source</th>
                    <th>Status</th>
                    {state.columns.map((col) => (
                      <th key={col.key}>
                        <span>{col.label ?? col.key}</span>
                        <button
                          type="button"
                          className="de-colremove"
                          title="Remove this column"
                          onClick={() =>
                            dispatch(actions.removeColumn({ key: col.key }))
                          }
                        >
                          ×
                        </button>
                      </th>
                    ))}
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {state.rows.map((row) => (
                    <tr
                      key={row.id}
                      className={selectedRow === row.id ? "de-selected" : ""}
                    >
                      <td className="de-source">
                        <button
                          type="button"
                          className="de-link"
                          onClick={() =>
                            setSelectedRow(
                              selectedRow === row.id ? null : row.id,
                            )
                          }
                          title="View source document"
                        >
                          {row.sourceName ?? "—"}
                        </button>
                        {row.error && (
                          <span className="de-rowerror" title={row.error}>
                            ⚠
                          </span>
                        )}
                      </td>
                      <td>
                        <span
                          className={`de-status de-status-${row.status.toLowerCase()}`}
                        >
                          {row.status}
                        </span>
                      </td>
                      {state.columns.map((col) => (
                        <td key={col.key}>
                          <input
                            type="text"
                            defaultValue={cellValue(row, col)}
                            style={{
                              borderLeftColor: confidenceColor(
                                cellConfidence(row, col),
                              ),
                            }}
                            title={
                              cellConfidence(row, col) == null
                                ? "no confidence"
                                : `confidence ${Math.round(
                                    (cellConfidence(row, col) ?? 0) * 100,
                                  )}%`
                            }
                            onBlur={(e) => {
                              if (e.target.value !== cellValue(row, col)) {
                                dispatch(
                                  actions.updateCell({
                                    rowId: row.id,
                                    columnKey: col.key,
                                    value: e.target.value,
                                  }),
                                );
                              }
                            }}
                          />
                        </td>
                      ))}
                      <td className="de-rowactions">
                        {row.status !== "APPROVED" && (
                          <button
                            type="button"
                            className="de-approve"
                            onClick={() =>
                              dispatch(
                                actions.approveRow({
                                  rowId: row.id,
                                  reviewedAt: new Date().toISOString(),
                                }),
                              )
                            }
                          >
                            Approve
                          </button>
                        )}
                        {row.status !== "REJECTED" && (
                          <button
                            type="button"
                            onClick={() =>
                              dispatch(actions.rejectRow({ rowId: row.id }))
                            }
                          >
                            Reject
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            fileBytesStore.delete(row.id);
                            if (selectedRow === row.id) setSelectedRow(null);
                            dispatch(actions.removeRow({ rowId: row.id }));
                          }}
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {/* Source preview drawer */}
      {selectedRow && (
        <aside className="de-drawer">
          <div className="de-drawer-head">
            <strong>Source document</strong>
            <button type="button" onClick={() => setSelectedRow(null)}>
              ✕
            </button>
          </div>
          {previewUrl ? (
            previewIsPdf ? (
              <iframe
                className="de-preview de-preview-pdf"
                src={previewUrl}
                title="source document"
              />
            ) : (
              <img
                className="de-preview"
                src={previewUrl}
                alt="source document"
              />
            )
          ) : (
            <p className="de-notice">
              Source bytes are no longer in memory (page reloaded). Re-drop the
              file to preview it.
            </p>
          )}
        </aside>
      )}
    </div>
  );
}

const EDITOR_CSS = `
.de-editor { position: relative; }
.de-editor .de-body { max-width: 76rem; margin: 0 auto; padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; font-size: 14px; }
.de-editor .de-header { display: flex; align-items: center; gap: 1rem; }
.de-editor .de-title { font-size: 1.25rem; font-weight: 600; border: none; border-bottom: 1px solid transparent; padding: 0.2rem 0; flex: 1; }
.de-editor .de-title:hover, .de-editor .de-title:focus { border-bottom-color: #d1d5db; outline: none; }
.de-editor .de-count { color: #6b7280; font-size: 0.8rem; white-space: nowrap; }
.de-editor .de-card { border: 1px solid #e5e7eb; border-radius: 0.75rem; padding: 1rem; background: #fff; }
.de-editor .de-config { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 1rem; }
.de-editor label { display: flex; flex-direction: column; gap: 0.25rem; }
.de-editor label > span { font-weight: 600; }
.de-editor input, .de-editor select { border: 1px solid #d1d5db; border-radius: 0.5rem; padding: 0.4rem 0.55rem; font: inherit; }
.de-editor small { color: #6b7280; font-size: 0.75rem; }
.de-editor .de-uploadzone { border: 2px dashed #d1d5db; border-radius: 0.75rem; padding: 1.5rem; text-align: center; cursor: pointer; color: #6b7280; }
.de-editor .de-uploadzone:hover { border-color: #9ca3af; background: #f9fafb; }
.de-editor .de-notice { color: #b45309; background: #fffbeb; border-radius: 0.5rem; padding: 0.5rem 0.75rem; margin-top: 0.6rem; }
.de-editor .de-toolbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.6rem; }
.de-editor .de-toolbar h3 { margin: 0; font-size: 1rem; }
.de-editor .de-toolbar-actions { display: flex; gap: 0.5rem; }
.de-editor button { border: 1px solid #d1d5db; background: #fff; border-radius: 0.5rem; padding: 0.35rem 0.7rem; cursor: pointer; font: inherit; }
.de-editor button:hover { background: #f3f4f6; }
.de-editor .de-approve { border-color: #16a34a; color: #15803d; font-weight: 600; }
.de-editor .de-tablewrap { overflow-x: auto; }
.de-editor .de-table { border-collapse: collapse; width: 100%; }
.de-editor .de-table th { text-align: left; font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.04em; color: #6b7280; padding: 0.4rem 0.5rem; white-space: nowrap; }
.de-editor .de-colremove { border: none; background: none; color: #9ca3af; cursor: pointer; padding: 0 0.2rem; font-size: 0.85rem; line-height: 1; }
.de-editor .de-colremove:hover { color: #dc2626; background: none; }
.de-editor .de-table td { padding: 0.2rem 0.4rem; border-top: 1px solid #f3f4f6; }
.de-editor .de-table input { width: 100%; min-width: 9rem; border-left-width: 3px; }
.de-editor .de-selected { background: #eef2ff; }
.de-editor .de-source { white-space: nowrap; }
.de-editor .de-link { border: none; background: none; color: #4f46e5; cursor: pointer; padding: 0; text-decoration: underline; }
.de-editor .de-rowerror { color: #dc2626; margin-left: 0.3rem; cursor: help; }
.de-editor .de-rowactions { display: flex; gap: 0.3rem; white-space: nowrap; }
.de-editor .de-status { font-size: 0.65rem; font-weight: 700; padding: 0.1rem 0.4rem; border-radius: 999px; background: #e5e7eb; color: #374151; }
.de-editor .de-status-approved { background: #dcfce7; color: #166534; }
.de-editor .de-status-rejected { background: #fee2e2; color: #991b1b; }
.de-editor .de-status-extracted { background: #fef9c3; color: #854d0e; }
.de-editor .de-dropoverlay { pointer-events: none; position: absolute; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; background: rgba(79,70,229,0.12); border: 2px dashed #4f46e5; border-radius: 0.75rem; }
.de-editor .de-dropoverlay p { font-weight: 600; color: #4338ca; }
.de-editor .de-drawer { position: fixed; top: 0; right: 0; height: 100vh; width: min(32rem, 45vw); background: #fff; border-left: 1px solid #e5e7eb; box-shadow: -8px 0 24px rgba(0,0,0,0.08); padding: 1rem; overflow: auto; z-index: 60; }
.de-editor .de-drawer-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; }
.de-editor .de-preview { width: 100%; height: auto; border: 1px solid #e5e7eb; border-radius: 0.5rem; }
.de-editor .de-preview-pdf { height: 80vh; }
`;

# @powerhousedao/document-data-extraction

Drop in documents or images, send them to an LLM of your choice, and get back
structured data — reviewed by a human and exportable to CSV.

This is a [Powerhouse](https://www.powerhouse.inc/) package. It ships:

- a **document model** (`document-recognition/data-extraction`) that accumulates
  extracted rows over time, with full operation history;
- an **editor** for [Connect](https://academy.vetra.io/) — drop files, recognise,
  review/correct, approve, export;
- a **standalone recognition engine** (`/recognition`) — framework-free, ~5 KB,
  usable anywhere you can run `fetch`.

The recognition step is **provider-agnostic** (bring your own model + API key via
OpenRouter) and **schema-locked** so documents of the same type produce aligned
columns instead of a sprawl of near-duplicate fields.

## Install

Into a Powerhouse project:

```bash
ph install @powerhousedao/document-data-extraction
```

The package's document model and editor are then loaded by your Reactor and
Connect automatically. To use only the engine in a plain TS/JS project:

```bash
npm install @powerhousedao/document-data-extraction
```

## Use it as a library

The engine has no dependency on React or Powerhouse — give it files and a model,
get structured fields back.

```ts
import {
  recognize,
  TEMPLATES,
} from "@powerhousedao/document-data-extraction/recognition";

const result = await recognize({
  apiKey: "sk-or-...",                 // your OpenRouter key (never stored by us)
  model: "google/gemini-2.5-flash",    // any vision model on openrouter.ai/models
  files: [file],                       // File objects: PNG/JPG/WebP or PDF
  template: TEMPLATES.find((t) => t.id === "invoice")!,
});

result.fields;
// [{ key: "total", label: "Total", value: "42.00", confidence: 0.97 }, ...]
```

Pass `columns` to lock extraction to an exact schema — the model is told to
return *only* those keys (null when absent), so repeated runs stay consistent:

```ts
await recognize({
  apiKey,
  model,
  files,
  template,
  columns: [{ key: "total", label: "Total" }, { key: "vendor" }],
});
```

PDFs are sent to OpenRouter natively (no client-side PDF rendering needed);
images are sent as image content.

## Use it as a Connect feature

Create a **Data Extraction** document in Connect, then:

1. Pick a document type — its columns come from a template (`invoice`,
   `expense`, or `generic`, which infers columns from the first document).
2. Drop one or more files. Each is recognised into its own row.
3. Review and correct cells inline; confidence is shown per cell.
4. **Approve** the rows you trust (human-in-the-loop).
5. **Export CSV** — approved rows, or all rows.

Every upload, edit, and approval is a recorded operation, so each value is
traceable to its source.

## What's in the package

| Import | Contents |
| --- | --- |
| `@powerhousedao/document-data-extraction` | package manifest, document models, editors, processor factory |
| `…/recognition` | `recognize`, `TEMPLATES`, `MODEL_PRESETS`, `fileToDataUrl`, types |
| `…/document-models` | the `DataExtraction` document model (state, actions, reducers, hooks) |
| `…/editors` | the `DataExtractionEditor` module |

## Models and keys

Any vision-capable model on [openrouter.ai/models](https://openrouter.ai/models)
works; `MODEL_PRESETS` offers a small curated set with a recommended default
(`google/gemini-2.5-flash` — fast and strong at OCR). The API key is supplied by
the user and, in the editor, kept in the browser's `localStorage` only — it is
**never** written into a document or its synced operation history.

## Requirements

- Powerhouse `6.1.x` (`document-model`, `@powerhousedao/reactor-browser`).
- React `19` is an *optional* peer — only needed if you use the editor.

## Development

```bash
ph vetra            # local Studio + Switchboard with codegen
npm run tsc         # type-check
npm run lint        # eslint
npm run test:coverage  # reducer + engine tests (100% coverage gate)
npm run build       # ph build + bundle the standalone engine entry
```

Document-model schema, operations, and reducers are authored through Vetra; the
generated code lives under `document-models/data-extraction/v1/gen` (do not edit
by hand). Reducer logic lives in `…/src/reducers`.

## Status & limits

Early (`0.1.0`), but functional end to end. Known limits:

- Recognition runs **client-side** with a user-supplied key; there is no
  server-side/headless recognition surface yet.
- Uploaded file **bytes are held in memory** for the session — extracted data
  persists, but to re-recognise after a page reload the file must be re-added.
- OpenRouter is the only built-in provider (the adapter is designed to be
  swappable).

## License

AGPL-3.0-only, in line with the Powerhouse stack.

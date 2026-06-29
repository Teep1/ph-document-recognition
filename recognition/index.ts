// Document recognition engine — the lightweight, framework-free core.
//
// No React, no `document-model`, no provider SDK: just `fetch`. Give it
// file(s)/image(s), a chosen model + key, and (optionally) a target field
// schema; get structured data back. Reusable in a Connect editor, a Node
// script, a worker, or any non-Powerhouse app.
//
// OpenRouter is the first adapter — it is itself a router over many vision
// models, so one adapter exposes a large catalog. `recognize()` speaks the
// OpenAI-compatible chat-completions shape, so retargeting another
// OpenAI-compatible base URL is a one-line change.

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export interface ModelPreset {
  id: string;
  label: string;
  note: string;
  recommended?: boolean;
}

// A curated starting catalog; `recommended` = current best pick for structured
// data recognition / OCR. Verified against OpenRouter's live catalog (2026-06).
// Model id is also free-text in the UI, so any vision model works.
export const MODEL_PRESETS: ModelPreset[] = [
  {
    id: "google/gemini-2.5-flash",
    label: "Gemini 2.5 Flash",
    note: "Fast, low cost, strong OCR — recommended default",
    recommended: true,
  },
  {
    id: "google/gemini-3-flash-preview",
    label: "Gemini 3 Flash (preview)",
    note: "Newest Gemini Flash — fast and capable",
  },
  {
    id: "anthropic/claude-opus-4.5",
    label: "Claude Opus 4.5",
    note: "Highest accuracy on complex / multi-column documents",
  },
  {
    id: "openai/gpt-5",
    label: "GPT-5",
    note: "Strong general vision + reasoning",
  },
  {
    id: "qwen/qwen3-vl-235b-a22b-instruct",
    label: "Qwen3-VL 235B",
    note: "Open-weight, good on dense text",
  },
];

// Target field schemas. `generic` extracts whatever is present; concrete types
// steer the model toward known fields. Intended to graduate into an editable
// `ExtractionTemplate` document model later.
export interface ExtractionTemplate {
  id: string;
  label: string;
  hint: string;
  fields: string[];
}

export const TEMPLATES: ExtractionTemplate[] = [
  {
    id: "generic",
    label: "Generic",
    hint: "Extract every labelled value you can find.",
    fields: [],
  },
  {
    id: "invoice",
    label: "Invoice",
    hint: "This is an invoice.",
    fields: [
      "invoice_number",
      "invoice_date",
      "due_date",
      "vendor_name",
      "vendor_address",
      "bill_to",
      "currency",
      "subtotal",
      "tax",
      "total",
    ],
  },
  {
    id: "expense",
    label: "Expense / Receipt",
    hint: "This is an expense receipt.",
    fields: [
      "merchant",
      "date",
      "currency",
      "subtotal",
      "tax",
      "total",
      "payment_method",
      "category",
    ],
  },
];

export interface RecognizedField {
  key: string;
  label?: string;
  value?: string;
  confidence?: number;
}

export interface RecognizeResult {
  fields: RecognizedField[];
  raw: string;
}

export interface TargetColumn {
  key: string;
  label?: string | null;
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function buildPrompt(
  template: ExtractionTemplate,
  columns?: readonly TargetColumn[],
): string {
  // Strict mode: a fixed column schema is supplied. The model MUST return
  // exactly those keys so documents of the same type line up — no invented or
  // renamed keys, no column explosion.
  if (columns && columns.length > 0) {
    const list = columns
      .map((c) => (c.label ? `"${c.key}" (${c.label})` : `"${c.key}"`))
      .join(", ");
    return [
      "You are a precise document data-extraction engine.",
      template.hint,
      `Extract EXACTLY these fields and no others: ${list}.`,
      "Use these exact keys verbatim. If a field is absent from the document, set its value to null.",
      "Do NOT add, rename, split, or invent any other keys.",
      'Respond with ONLY a JSON object of the form: {"fields":[{"key":"<one of the keys above>","value":"string or null","confidence":0.0}]}',
      "confidence is your 0-1 certainty for that field.",
      "Do not wrap the JSON in markdown fences or add commentary.",
    ].join(" ");
  }

  // Open mode: no schema yet (used to seed a schema from the first document).
  const expected =
    template.fields.length > 0
      ? ` Prioritise these fields when present: ${template.fields.join(", ")}.`
      : "";
  return [
    "You are a precise document data-extraction engine.",
    template.hint,
    expected,
    "Read the attached document image(s) and extract the labelled data.",
    "Respond with ONLY a JSON object of the form:",
    '{"fields":[{"key":"snake_case_key","label":"Human Label","value":"string value","confidence":0.0}]}',
    "confidence is your 0-1 certainty for that single field.",
    "Do not wrap the JSON in markdown fences or add commentary.",
  ].join(" ");
}

function extractJson(text: string): unknown {
  const trimmed = text
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "");
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("Model did not return JSON");
  }
  return JSON.parse(trimmed.slice(start, end + 1));
}

// Safe stringify for untrusted model JSON (avoids "[object Object]").
function str(v: unknown): string | undefined {
  if (v == null) return undefined;
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  return JSON.stringify(v);
}

function coerceFields(parsed: unknown): RecognizedField[] {
  const raw =
    typeof parsed === "object" && parsed !== null && "fields" in parsed
      ? parsed.fields
      : parsed;
  if (!Array.isArray(raw)) throw new Error("Model JSON had no 'fields' array");
  return raw
    .filter(
      (f): f is Record<string, unknown> => typeof f === "object" && f !== null,
    )
    .map((f) => ({
      key: str(f.key) ?? str(f.label) ?? "field",
      label: str(f.label),
      value: str(f.value),
      confidence: typeof f.confidence === "number" ? f.confidence : undefined,
    }));
}

/**
 * Send one or more documents/images to the chosen model and get structured
 * fields back. When `columns` is provided (non-empty), extraction is locked to
 * exactly those keys.
 */
export async function recognize(opts: {
  apiKey: string;
  model: string;
  files: File[];
  template: ExtractionTemplate;
  columns?: readonly TargetColumn[];
}): Promise<RecognizeResult> {
  const { apiKey, model, files, template, columns } = opts;
  if (!apiKey) throw new Error("No API key set");
  if (files.length === 0) throw new Error("No files to recognise");

  // Images are sent as `image_url`; PDFs as a `file` part. OpenRouter ingests
  // PDFs natively (falling back to its free parser), so no client-side PDF
  // rendering or extra dependency is needed. `plugins` is omitted so OpenRouter
  // auto-selects the model's native file support first.
  const fileParts = await Promise.all(
    files.map(async (f) => {
      const url = await fileToDataUrl(f);
      const isPdf =
        f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");
      return isPdf
        ? { type: "file", file: { filename: f.name, file_data: url } }
        : { type: "image_url", image_url: { url } };
    }),
  );
  const content = [
    { type: "text", text: buildPrompt(template, columns) },
    ...fileParts,
  ];

  const res = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0,
      messages: [{ role: "user", content }],
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`OpenRouter ${res.status}: ${body.slice(0, 300)}`);
  }

  const json = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = json.choices?.[0]?.message?.content ?? "";
  if (!text) throw new Error("Empty response from model");

  return { fields: coerceFields(extractJson(text)), raw: text };
}

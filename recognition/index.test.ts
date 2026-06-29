import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MODEL_PRESETS, recognize, TEMPLATES } from "recognition";

// --- test doubles -----------------------------------------------------------

let readerMode: "ok" | "error" = "ok";

class FakeFileReader {
  result: string | null = null;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  readAsDataURL(file: { type?: string }) {
    if (readerMode === "error") {
      this.onerror?.();
      return;
    }
    this.result = `data:${file.type || "application/octet-stream"};base64,QUJD`;
    this.onload?.();
  }
}

function file(name: string, type: string): File {
  return { name, type } as unknown as File;
}

interface FetchedBody {
  model: string;
  messages: {
    role: string;
    content: { type: string; [k: string]: unknown }[];
  }[];
}

function mockFetch(
  content: unknown,
  opts: { ok?: boolean; status?: number; bodyText?: string } = {},
) {
  const fn = vi.fn((_input: string, _init: { body: string }) =>
    Promise.resolve({
      ok: opts.ok ?? true,
      status: opts.status ?? 200,
      json: () => Promise.resolve({ choices: [{ message: { content } }] }),
      text: () => Promise.resolve(opts.bodyText ?? ""),
    }),
  );
  globalThis.fetch = fn as unknown as typeof fetch;
  return fn;
}

function sentBody(fn: ReturnType<typeof mockFetch>): FetchedBody {
  return JSON.parse(fn.mock.calls[0][1].body) as FetchedBody;
}

const generic = TEMPLATES.find((t) => t.id === "generic")!;
const invoice = TEMPLATES.find((t) => t.id === "invoice")!;
const KEY = "sk-test";
const MODEL = MODEL_PRESETS[0].id;

beforeEach(() => {
  readerMode = "ok";
  (globalThis as unknown as { FileReader: unknown }).FileReader =
    FakeFileReader;
});
afterEach(() => {
  vi.restoreAllMocks();
});

// --- parsing ----------------------------------------------------------------

describe("recognize – response parsing", () => {
  it("parses fields and coerces value types, key fallbacks and confidence", async () => {
    mockFetch(
      JSON.stringify({
        fields: [
          { key: "total", label: "Total", value: "42", confidence: 0.9 },
          { key: "vendor", value: 5 }, // numeric value, no label/confidence
          { label: "Only Label", value: true }, // key from label, boolean value
          { value: { nested: 1 } }, // key -> "field", object value
          { key: "c0", value: "x", confidence: 0 }, // confidence 0 kept
          { key: "bad", value: "y", confidence: "high" }, // non-number confidence -> undefined
        ],
      }),
    );
    const { fields } = await recognize({
      apiKey: KEY,
      model: MODEL,
      files: [file("a.png", "image/png")],
      template: generic,
    });
    expect(fields[0]).toEqual({
      key: "total",
      label: "Total",
      value: "42",
      confidence: 0.9,
    });
    expect(fields[1]).toMatchObject({ key: "vendor", value: "5" });
    expect(fields[1].confidence).toBeUndefined();
    expect(fields[2]).toMatchObject({ key: "Only Label", value: "true" });
    expect(fields[3].key).toBe("field");
    expect(fields[3].value).toBe('{"nested":1}');
    expect(fields[4].confidence).toBe(0);
    expect(fields[5].confidence).toBeUndefined();
  });

  it("extracts JSON from a fenced / chatty response", async () => {
    mockFetch('```json\n{"fields":[{"key":"a","value":"1"}]}\n```');
    const { fields } = await recognize({
      apiKey: KEY,
      model: MODEL,
      files: [file("a.png", "image/png")],
      template: generic,
    });
    expect(fields).toHaveLength(1);
    expect(fields[0].key).toBe("a");
  });

  it("throws when the response contains no JSON", async () => {
    mockFetch("sorry, no data here");
    await expect(
      recognize({
        apiKey: KEY,
        model: MODEL,
        files: [file("a.png", "image/png")],
        template: generic,
      }),
    ).rejects.toThrow("Model did not return JSON");
  });

  it("throws when JSON lacks a fields array", async () => {
    mockFetch(JSON.stringify({ foo: "bar" }));
    await expect(
      recognize({
        apiKey: KEY,
        model: MODEL,
        files: [file("a.png", "image/png")],
        template: generic,
      }),
    ).rejects.toThrow("no 'fields' array");
  });

  it("throws on an empty model response", async () => {
    const fn = vi.fn(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ choices: [] }),
        text: () => Promise.resolve(""),
      }),
    );
    globalThis.fetch = fn as unknown as typeof fetch;
    await expect(
      recognize({
        apiKey: KEY,
        model: MODEL,
        files: [file("a.png", "image/png")],
        template: generic,
      }),
    ).rejects.toThrow("Empty response from model");
  });
});

// --- request shaping --------------------------------------------------------

describe("recognize – request shaping", () => {
  it("sends images as image_url and PDFs as a file part", async () => {
    const fn = mockFetch(JSON.stringify({ fields: [] }));
    await recognize({
      apiKey: KEY,
      model: MODEL,
      files: [
        file("scan.png", "image/png"),
        file("doc.pdf", "application/pdf"),
      ],
      template: generic,
    });
    const parts = sentBody(fn).messages[0].content;
    expect(parts[0].type).toBe("text");
    expect(parts[1].type).toBe("image_url");
    expect(parts[2].type).toBe("file");
    expect((parts[2].file as { filename: string }).filename).toBe("doc.pdf");
  });

  it("builds a strict prompt locked to the given columns", async () => {
    const fn = mockFetch(JSON.stringify({ fields: [] }));
    await recognize({
      apiKey: KEY,
      model: MODEL,
      files: [file("a.png", "image/png")],
      template: invoice,
      columns: [{ key: "total", label: "Total" }, { key: "vendor" }],
    });
    const text = sentBody(fn).messages[0].content[0].text as string;
    expect(text).toContain("EXACTLY these fields");
    expect(text).toContain('"total" (Total)');
    expect(text).toContain('"vendor"');
  });

  it("builds an open prompt that prioritises template fields", async () => {
    const fn = mockFetch(JSON.stringify({ fields: [] }));
    await recognize({
      apiKey: KEY,
      model: MODEL,
      files: [file("a.png", "image/png")],
      template: invoice,
    });
    const text = sentBody(fn).messages[0].content[0].text as string;
    expect(text).toContain("Prioritise these fields");
    expect(text).toContain("invoice_number");
  });

  it("builds a plain open prompt for the generic template", async () => {
    const fn = mockFetch(JSON.stringify({ fields: [] }));
    await recognize({
      apiKey: KEY,
      model: MODEL,
      files: [file("a.png", "image/png")],
      template: generic,
    });
    const text = sentBody(fn).messages[0].content[0].text as string;
    expect(text).not.toContain("Prioritise these fields");
    expect(text).not.toContain("EXACTLY these fields");
  });
});

// --- error handling ---------------------------------------------------------

describe("recognize – errors", () => {
  it("rejects without an API key", async () => {
    await expect(
      recognize({
        apiKey: "",
        model: MODEL,
        files: [file("a.png", "image/png")],
        template: generic,
      }),
    ).rejects.toThrow("No API key set");
  });

  it("rejects with no files", async () => {
    await expect(
      recognize({ apiKey: KEY, model: MODEL, files: [], template: generic }),
    ).rejects.toThrow("No files to recognise");
  });

  it("surfaces a non-OK HTTP response", async () => {
    mockFetch("", { ok: false, status: 500, bodyText: "server boom" });
    await expect(
      recognize({
        apiKey: KEY,
        model: MODEL,
        files: [file("a.png", "image/png")],
        template: generic,
      }),
    ).rejects.toThrow("OpenRouter 500: server boom");
  });

  it("rejects when a file cannot be read", async () => {
    mockFetch(JSON.stringify({ fields: [] }));
    readerMode = "error";
    await expect(
      recognize({
        apiKey: KEY,
        model: MODEL,
        files: [file("a.png", "image/png")],
        template: generic,
      }),
    ).rejects.toThrow("Could not read a.png");
  });
});

// Table-specific helpers for the Data Extraction editor: column labelling and
// CSV export. The recognition/model logic is shared with the single-document
// recognition logic is the shared engine in the top-level `recognition/` module.

export function humanize(key: string): string {
  return key
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export function confidenceColor(c: number | null | undefined): string {
  if (c == null) return "#d1d5db";
  if (c >= 0.85) return "#16a34a";
  if (c >= 0.6) return "#ca8a04";
  return "#dc2626";
}

function csvEscape(v: string): string {
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export interface CsvColumn {
  key: string;
  label?: string | null;
}
export interface CsvCell {
  columnKey: string;
  value?: string | null;
}
export interface CsvRow {
  sourceName?: string | null;
  cells: readonly CsvCell[];
}

export function toCsv(
  columns: readonly CsvColumn[],
  rows: readonly CsvRow[],
): string {
  const header = [
    "source_document",
    ...columns.map((c) => csvEscape(c.label || c.key)),
  ].join(",");
  const lines = rows.map((r) =>
    [
      csvEscape(r.sourceName ?? ""),
      ...columns.map((c) => {
        const cell = r.cells.find((x) => x.columnKey === c.key);
        return csvEscape(cell?.value ?? "");
      }),
    ].join(","),
  );
  return [header, ...lines].join("\n");
}

export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

import {
  addColumn,
  addRow,
  approveRow,
  reducer,
  rejectRow,
  removeColumn,
  removeRow,
  setColumns,
  setDocumentType,
  setRowError,
  setTableName,
  updateCell,
  utils,
} from "document-models/data-extraction/v1";
import { describe, expect, it } from "vitest";

const ISO = "2026-06-25T12:00:00.000Z";

function rowInput(over: Record<string, unknown> = {}) {
  return {
    id: "row-1",
    sourceName: "invoice.pdf",
    model: "google/gemini-2.5-flash",
    extractedAt: ISO,
    rawResponse: '{"ok":true}',
    cells: [
      { columnKey: "total", value: "42.00", confidence: 0.9 },
      { columnKey: "vendor", value: "Acme", confidence: 0 },
    ],
    ...over,
  };
}

describe("Data Extraction – build a table over time", () => {
  it("configures columns, adds rows from extraction, reviews and approves", () => {
    let doc = utils.createDocument();

    doc = reducer(doc, setTableName({ name: "Invoices" }));
    doc = reducer(doc, setDocumentType({ documentType: "invoice" }));
    doc = reducer(
      doc,
      setColumns({
        columns: [
          { key: "total", label: "Total" },
          { key: "vendor", label: "Vendor" },
        ],
      }),
    );
    expect(doc.state.global.name).toBe("Invoices");
    expect(doc.state.global.documentType).toBe("invoice");
    expect(doc.state.global.columns).toHaveLength(2);

    doc = reducer(doc, addRow(rowInput({ id: "r1" })));
    doc = reducer(doc, addRow(rowInput({ id: "r2", sourceName: "inv2.pdf" })));
    expect(doc.state.global.rows).toHaveLength(2);
    const row = doc.state.global.rows[0];
    expect(row.status).toBe("EXTRACTED");
    expect(row.cells[0].source).toBe("AI");
    expect(row.cells[1].confidence).toBe(0); // ?? keeps 0

    doc = reducer(
      doc,
      updateCell({ rowId: "r1", columnKey: "total", value: "43.00" }),
    );
    expect(doc.state.global.rows[0].cells[0].value).toBe("43.00");
    expect(doc.state.global.rows[0].cells[0].source).toBe("AI_CORRECTED");

    doc = reducer(doc, approveRow({ rowId: "r1", reviewedAt: ISO }));
    expect(doc.state.global.rows[0].status).toBe("APPROVED");
    expect(doc.state.global.rows[0].reviewedAt).toBe(ISO);

    doc = reducer(doc, rejectRow({ rowId: "r2" }));
    expect(doc.state.global.rows[1].status).toBe("REJECTED");
  });
});

describe("columns", () => {
  it("nulls a missing column label and document type", () => {
    let doc = utils.createDocument();
    doc = reducer(doc, setDocumentType({ documentType: null }));
    doc = reducer(doc, setColumns({ columns: [{ key: "a" }] }));
    expect(doc.state.global.documentType).toBeNull();
    expect(doc.state.global.columns[0].label).toBeNull();
  });

  it("adds a column and rejects a duplicate key", () => {
    let doc = utils.createDocument();
    doc = reducer(doc, addColumn({ key: "total", label: "Total" }));
    doc = reducer(doc, addColumn({ key: "x" })); // no label -> null
    doc = reducer(doc, addColumn({ key: "total" }));
    expect(doc.state.global.columns).toHaveLength(2);
    expect(doc.state.global.columns[1].label).toBeNull();
    expect(doc.operations.global[2].error).toBe(
      "A column with this key already exists",
    );
  });

  it("removes a column and prunes matching cells from rows", () => {
    let doc = utils.createDocument();
    doc = reducer(doc, addColumn({ key: "total" }));
    doc = reducer(doc, addRow(rowInput({ id: "r1" }))); // cells: total, vendor
    doc = reducer(doc, removeColumn({ key: "total" }));
    expect(doc.state.global.columns).toHaveLength(0);
    const keys = doc.state.global.rows[0].cells.map((c) => c.columnKey);
    expect(keys).toEqual(["vendor"]); // total pruned, vendor kept
  });

  it("rejects removing a missing column", () => {
    let doc = utils.createDocument();
    doc = reducer(doc, removeColumn({ key: "nope" }));
    expect(doc.operations.global[0].error).toBe("Column not found");
  });
});

describe("rows", () => {
  it("nulls optional row metadata when omitted", () => {
    let doc = utils.createDocument();
    doc = reducer(doc, addRow({ id: "r1", cells: [{ columnKey: "a" }] }));
    const row = doc.state.global.rows[0];
    expect(row.sourceName).toBeNull();
    expect(row.model).toBeNull();
    expect(row.extractedAt).toBeNull();
    expect(row.rawResponse).toBeNull();
    expect(row.cells[0].value).toBeNull();
    expect(row.cells[0].confidence).toBeNull();
  });

  it("rejects a duplicate row id", () => {
    let doc = utils.createDocument();
    doc = reducer(doc, addRow(rowInput({ id: "dup" })));
    doc = reducer(doc, addRow(rowInput({ id: "dup" })));
    expect(doc.operations.global[1].error).toBe(
      "A row with this id already exists",
    );
    expect(doc.state.global.rows).toHaveLength(1);
  });

  it("rejects removing a missing row", () => {
    let doc = utils.createDocument();
    doc = reducer(doc, removeRow({ rowId: "nope" }));
    expect(doc.operations.global[0].error).toBe("Row not found");
  });

  it("removes an existing row", () => {
    let doc = utils.createDocument();
    doc = reducer(doc, addRow(rowInput({ id: "r1" })));
    doc = reducer(doc, removeRow({ rowId: "r1" }));
    expect(doc.state.global.rows).toHaveLength(0);
  });
});

describe("updateCell", () => {
  it("creates a new cell when the column is absent and marks it HUMAN", () => {
    let doc = utils.createDocument();
    doc = reducer(doc, addRow({ id: "r1", cells: [] }));
    doc = reducer(
      doc,
      updateCell({ rowId: "r1", columnKey: "note", value: "hi" }),
    );
    const cell = doc.state.global.rows[0].cells[0];
    expect(cell.columnKey).toBe("note");
    expect(cell.value).toBe("hi");
    expect(cell.source).toBe("HUMAN");

    // new cell with an empty value -> null (falsy branch)
    doc = reducer(
      doc,
      updateCell({ rowId: "r1", columnKey: "blank", value: null }),
    );
    expect(doc.state.global.rows[0].cells[1].value).toBeNull();
  });

  it("downgrades an already-corrected cell to HUMAN and nulls empty value", () => {
    let doc = utils.createDocument();
    doc = reducer(doc, addRow(rowInput({ id: "r1" }))); // total = AI
    doc = reducer(
      doc,
      updateCell({ rowId: "r1", columnKey: "total", value: "1" }),
    );
    // now AI_CORRECTED; update again -> HUMAN branch, empty value -> null
    doc = reducer(
      doc,
      updateCell({ rowId: "r1", columnKey: "total", value: null }),
    );
    const cell = doc.state.global.rows[0].cells[0];
    expect(cell.value).toBeNull();
    expect(cell.source).toBe("HUMAN");
  });

  it("rejects updating a cell on a missing row", () => {
    let doc = utils.createDocument();
    doc = reducer(
      doc,
      updateCell({ rowId: "nope", columnKey: "a", value: "x" }),
    );
    expect(doc.operations.global[0].error).toBe("Row not found");
  });
});

describe("row review errors", () => {
  it("rejects approve / reject / setError on a missing row", () => {
    let doc = utils.createDocument();
    doc = reducer(doc, approveRow({ rowId: "nope", reviewedAt: ISO }));
    doc = reducer(doc, rejectRow({ rowId: "nope" }));
    doc = reducer(doc, setRowError({ rowId: "nope", error: "boom" }));
    expect(doc.operations.global[0].error).toBe("Row not found");
    expect(doc.operations.global[1].error).toBe("Row not found");
    expect(doc.operations.global[2].error).toBe("Row not found");
  });

  it("records a row-level error", () => {
    let doc = utils.createDocument();
    doc = reducer(doc, addRow(rowInput({ id: "r1" })));
    doc = reducer(doc, setRowError({ rowId: "r1", error: "model timeout" }));
    expect(doc.state.global.rows[0].error).toBe("model timeout");
  });
});

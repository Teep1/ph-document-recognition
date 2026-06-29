import type { DataExtractionExtractionOperations } from "document-models/data-extraction/v1";
import {
  ApproveRowNotFoundError,
  ColumnNotFoundError,
  DuplicateColumnError,
  DuplicateRowError,
  RejectRowNotFoundError,
  RemoveRowNotFoundError,
  RowNotFoundError,
  SetErrorRowNotFoundError,
} from "../../gen/extraction/error.js";

export const dataExtractionExtractionOperations: DataExtractionExtractionOperations =
  {
    setTableNameOperation(state, action) {
      state.name = action.input.name;
    },
    setDocumentTypeOperation(state, action) {
      state.documentType = action.input.documentType || null;
    },
    setColumnsOperation(state, action) {
      state.columns = action.input.columns.map((c) => ({
        key: c.key,
        label: c.label || null,
      }));
    },
    addColumnOperation(state, action) {
      if (state.columns.some((c) => c.key === action.input.key)) {
        throw new DuplicateColumnError("A column with this key already exists");
      }
      state.columns.push({
        key: action.input.key,
        label: action.input.label || null,
      });
    },
    removeColumnOperation(state, action) {
      const idx = state.columns.findIndex((c) => c.key === action.input.key);
      if (idx === -1) {
        throw new ColumnNotFoundError("Column not found");
      }
      state.columns.splice(idx, 1);
      for (const row of state.rows) {
        row.cells = row.cells.filter(
          (cell) => cell.columnKey !== action.input.key,
        );
      }
    },
    addRowOperation(state, action) {
      if (state.rows.some((r) => r.id === action.input.id)) {
        throw new DuplicateRowError("A row with this id already exists");
      }
      state.rows.push({
        id: action.input.id,
        sourceName: action.input.sourceName || null,
        status: "EXTRACTED",
        cells: action.input.cells.map((c) => ({
          columnKey: c.columnKey,
          value: c.value || null,
          confidence: c.confidence ?? null,
          source: "AI",
        })),
        model: action.input.model || null,
        extractedAt: action.input.extractedAt || null,
        reviewedAt: null,
        rawResponse: action.input.rawResponse || null,
        error: null,
      });
    },
    updateCellOperation(state, action) {
      const row = state.rows.find((r) => r.id === action.input.rowId);
      if (!row) {
        throw new RowNotFoundError("Row not found");
      }
      const cell = row.cells.find(
        (c) => c.columnKey === action.input.columnKey,
      );
      if (cell) {
        cell.value = action.input.value || null;
        cell.source = cell.source === "AI" ? "AI_CORRECTED" : "HUMAN";
      } else {
        row.cells.push({
          columnKey: action.input.columnKey,
          value: action.input.value || null,
          confidence: null,
          source: "HUMAN",
        });
      }
    },
    approveRowOperation(state, action) {
      const row = state.rows.find((r) => r.id === action.input.rowId);
      if (!row) {
        throw new ApproveRowNotFoundError("Row not found");
      }
      row.status = "APPROVED";
      row.reviewedAt = action.input.reviewedAt;
    },
    rejectRowOperation(state, action) {
      const row = state.rows.find((r) => r.id === action.input.rowId);
      if (!row) {
        throw new RejectRowNotFoundError("Row not found");
      }
      row.status = "REJECTED";
    },
    removeRowOperation(state, action) {
      const idx = state.rows.findIndex((r) => r.id === action.input.rowId);
      if (idx === -1) {
        throw new RemoveRowNotFoundError("Row not found");
      }
      state.rows.splice(idx, 1);
    },
    setRowErrorOperation(state, action) {
      const row = state.rows.find((r) => r.id === action.input.rowId);
      if (!row) {
        throw new SetErrorRowNotFoundError("Row not found");
      }
      row.error = action.input.error;
    },
  };

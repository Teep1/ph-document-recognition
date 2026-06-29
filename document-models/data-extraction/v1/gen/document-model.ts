import type { DocumentModelGlobalState } from "document-model";

export const documentModel: DocumentModelGlobalState = {
  id: "document-recognition/data-extraction",
  name: "Data Extraction",
  author: {
    name: "Powerhouse",
    website: "",
  },
  extension: ".dex",
  description:
    "Drop one or more documents/images; each is sent to an LLM of your choice and structured data is returned. Results accumulate as reviewable rows in a strict, type-locked table and export to CSV.",
  specifications: [
    {
      state: {
        local: {
          schema: "",
          examples: [],
          initialValue: "",
        },
        global: {
          schema:
            "enum RowStatus {\n    EXTRACTED\n    APPROVED\n    REJECTED\n}\n\nenum CellSource {\n    AI\n    HUMAN\n    AI_CORRECTED\n}\n\ntype ExtractionColumn {\n    key: String!\n    label: String\n}\n\ntype ExtractionCell {\n    columnKey: String!\n    value: String\n    confidence: Float\n    source: CellSource!\n}\n\ntype ExtractionRow {\n    id: OID!\n    sourceName: String\n    status: RowStatus!\n    cells: [ExtractionCell!]!\n    model: String\n    extractedAt: DateTime\n    reviewedAt: DateTime\n    rawResponse: String\n    error: String\n}\n\ntype DataExtractionState {\n    name: String\n    documentType: String\n    columns: [ExtractionColumn!]!\n    rows: [ExtractionRow!]!\n}",
          examples: [],
          initialValue:
            '{"name":null,"documentType":null,"columns":[],"rows":[]}',
        },
      },
      modules: [
        {
          id: "cfe346c9-f6fd-4115-acfa-a57ccf199299",
          name: "extraction",
          description: "Column, row, cell and review operations",
          operations: [
            {
              id: "5f52cb45-6681-4048-862e-143004749a74",
              name: "SET_TABLE_NAME",
              description: "",
              schema: "input SetTableNameInput {\n    name: String!\n}",
              template: "",
              reducer: "state.name = action.input.name;",
              errors: [],
              examples: [],
              scope: "global",
            },
            {
              id: "67c2e55c-de2b-4740-a9b6-6d43203b8384",
              name: "SET_DOCUMENT_TYPE",
              description: "",
              schema:
                "input SetDocumentTypeInput {\n    documentType: String\n}",
              template: "",
              reducer:
                "state.documentType = action.input.documentType || null;",
              errors: [],
              examples: [],
              scope: "global",
            },
            {
              id: "4080d2d2-00a0-40ca-a422-822f0b21e964",
              name: "SET_COLUMNS",
              description: "",
              schema:
                "input SetColumnsInput {\n    columns: [ColumnInput!]!\n}\n\ninput ColumnInput {\n    key: String!\n    label: String\n}",
              template: "",
              reducer:
                "state.columns = action.input.columns.map((c) => ({\n  key: c.key,\n  label: c.label || null,\n}));",
              errors: [],
              examples: [],
              scope: "global",
            },
            {
              id: "61bb5bfb-e4ac-4acf-8d5d-92fa984380ea",
              name: "ADD_COLUMN",
              description: "",
              schema:
                "input AddColumnInput {\n    key: String!\n    label: String\n}",
              template: "",
              reducer:
                'if (state.columns.some((c) => c.key === action.input.key)) {\n  throw new DuplicateColumnError("A column with this key already exists");\n}\nstate.columns.push({ key: action.input.key, label: action.input.label || null });',
              errors: [
                {
                  id: "c1f47fb2-e9db-44e9-91ff-dbb4ae6bccf5",
                  name: "DuplicateColumnError",
                  code: "DUPLICATE_COLUMN",
                  description: "A column with this key already exists",
                  template: "",
                },
              ],
              examples: [],
              scope: "global",
            },
            {
              id: "dccbfd71-9692-4a53-991d-44a873fc63d7",
              name: "REMOVE_COLUMN",
              description: "",
              schema: "input RemoveColumnInput {\n    key: String!\n}",
              template: "",
              reducer:
                'const idx = state.columns.findIndex((c) => c.key === action.input.key);\nif (idx === -1) {\n  throw new ColumnNotFoundError("Column not found");\n}\nstate.columns.splice(idx, 1);\nfor (const row of state.rows) {\n  row.cells = row.cells.filter((cell) => cell.columnKey !== action.input.key);\n}',
              errors: [
                {
                  id: "b3cd8fe9-a372-4d64-b49c-1821ae90861b",
                  name: "ColumnNotFoundError",
                  code: "COLUMN_NOT_FOUND",
                  description: "No column with the given key exists",
                  template: "",
                },
              ],
              examples: [],
              scope: "global",
            },
            {
              id: "5f1ab762-b452-40a3-b3d2-18616bd482e3",
              name: "ADD_ROW",
              description: "",
              schema:
                "input AddRowInput {\n    id: OID!\n    sourceName: String\n    model: String\n    extractedAt: DateTime\n    rawResponse: String\n    cells: [RowCellInput!]!\n}\n\ninput RowCellInput {\n    columnKey: String!\n    value: String\n    confidence: Float\n}",
              template: "",
              reducer:
                'if (state.rows.some((r) => r.id === action.input.id)) {\n  throw new DuplicateRowError("A row with this id already exists");\n}\nstate.rows.push({\n  id: action.input.id,\n  sourceName: action.input.sourceName || null,\n  status: "EXTRACTED",\n  cells: action.input.cells.map((c) => ({\n    columnKey: c.columnKey,\n    value: c.value || null,\n    confidence: c.confidence ?? null,\n    source: "AI",\n  })),\n  model: action.input.model || null,\n  extractedAt: action.input.extractedAt || null,\n  reviewedAt: null,\n  rawResponse: action.input.rawResponse || null,\n  error: null,\n});',
              errors: [
                {
                  id: "89b55447-7921-4692-b448-a8c8afd69246",
                  name: "DuplicateRowError",
                  code: "DUPLICATE_ROW",
                  description: "A row with this id already exists",
                  template: "",
                },
              ],
              examples: [],
              scope: "global",
            },
            {
              id: "f8278c43-e2d6-4cfc-a77c-fe22d06b4498",
              name: "UPDATE_CELL",
              description: "",
              schema:
                "input UpdateCellInput {\n    rowId: OID!\n    columnKey: String!\n    value: String\n}",
              template: "",
              reducer:
                'const row = state.rows.find((r) => r.id === action.input.rowId);\nif (!row) {\n  throw new RowNotFoundError("Row not found");\n}\nconst cell = row.cells.find((c) => c.columnKey === action.input.columnKey);\nif (cell) {\n  cell.value = action.input.value || null;\n  cell.source = cell.source === "AI" ? "AI_CORRECTED" : "HUMAN";\n} else {\n  row.cells.push({\n    columnKey: action.input.columnKey,\n    value: action.input.value || null,\n    confidence: null,\n    source: "HUMAN",\n  });\n}',
              errors: [
                {
                  id: "1a970fe0-b8c4-474e-8b4b-04478b14f1c0",
                  name: "RowNotFoundError",
                  code: "ROW_NOT_FOUND",
                  description: "No row with the given id exists",
                  template: "",
                },
              ],
              examples: [],
              scope: "global",
            },
            {
              id: "1b13d4e0-44b7-4526-807a-f151cddc4f56",
              name: "APPROVE_ROW",
              description: "",
              schema:
                "input ApproveRowInput {\n    rowId: OID!\n    reviewedAt: DateTime!\n}",
              template: "",
              reducer:
                'const row = state.rows.find((r) => r.id === action.input.rowId);\nif (!row) {\n  throw new ApproveRowNotFoundError("Row not found");\n}\nrow.status = "APPROVED";\nrow.reviewedAt = action.input.reviewedAt;',
              errors: [
                {
                  id: "5f3e6fed-a06d-4630-8915-50a430a092c1",
                  name: "ApproveRowNotFoundError",
                  code: "APPROVE_ROW_NOT_FOUND",
                  description: "No row with the given id exists",
                  template: "",
                },
              ],
              examples: [],
              scope: "global",
            },
            {
              id: "e5fe4730-6547-4342-9d95-c74083789538",
              name: "REJECT_ROW",
              description: "",
              schema: "input RejectRowInput {\n    rowId: OID!\n}",
              template: "",
              reducer:
                'const row = state.rows.find((r) => r.id === action.input.rowId);\nif (!row) {\n  throw new RejectRowNotFoundError("Row not found");\n}\nrow.status = "REJECTED";',
              errors: [
                {
                  id: "95f00dcc-07bd-42e2-8560-044b33b9260e",
                  name: "RejectRowNotFoundError",
                  code: "REJECT_ROW_NOT_FOUND",
                  description: "No row with the given id exists",
                  template: "",
                },
              ],
              examples: [],
              scope: "global",
            },
            {
              id: "79e304d2-4389-4aaa-8fe6-fd88c2a7b011",
              name: "REMOVE_ROW",
              description: "",
              schema: "input RemoveRowInput {\n    rowId: OID!\n}",
              template: "",
              reducer:
                'const idx = state.rows.findIndex((r) => r.id === action.input.rowId);\nif (idx === -1) {\n  throw new RemoveRowNotFoundError("Row not found");\n}\nstate.rows.splice(idx, 1);',
              errors: [
                {
                  id: "4ac3fa61-e4de-428a-bbbc-d0b288680a94",
                  name: "RemoveRowNotFoundError",
                  code: "REMOVE_ROW_NOT_FOUND",
                  description: "No row with the given id exists",
                  template: "",
                },
              ],
              examples: [],
              scope: "global",
            },
            {
              id: "18b629ee-1337-4ac4-b470-259257c12619",
              name: "SET_ROW_ERROR",
              description: "",
              schema:
                "input SetRowErrorInput {\n    rowId: OID!\n    error: String!\n}",
              template: "",
              reducer:
                'const row = state.rows.find((r) => r.id === action.input.rowId);\nif (!row) {\n  throw new SetErrorRowNotFoundError("Row not found");\n}\nrow.error = action.input.error;',
              errors: [
                {
                  id: "f46b4f39-43cd-4692-9dca-e5351943ec5f",
                  name: "SetErrorRowNotFoundError",
                  code: "SET_ERROR_ROW_NOT_FOUND",
                  description: "No row with the given id exists",
                  template: "",
                },
              ],
              examples: [],
              scope: "global",
            },
          ],
        },
      ],
      version: 1,
      changeLog: [],
    },
  ],
};

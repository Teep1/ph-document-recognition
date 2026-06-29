export type Maybe<T> = T | null | undefined;
export type InputMaybe<T> = T | null | undefined;
export type Exact<T extends { [key: string]: unknown }> = {
  [K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]: Maybe<T[SubKey]>;
};
export type MakeEmpty<
  T extends { [key: string]: unknown },
  K extends keyof T,
> = { [_ in K]?: never };
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
    };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  Address: { input: `${string}:0x${string}`; output: `${string}:0x${string}` };
  Amount: {
    input: { unit?: string; value?: number };
    output: { unit?: string; value?: number };
  };
  Amount_Crypto: {
    input: { unit: string; value: string };
    output: { unit: string; value: string };
  };
  Amount_Currency: {
    input: { unit: string; value: string };
    output: { unit: string; value: string };
  };
  Amount_Fiat: {
    input: { unit: string; value: number };
    output: { unit: string; value: number };
  };
  Amount_Money: { input: number; output: number };
  Amount_Percentage: { input: number; output: number };
  Amount_Tokens: { input: number; output: number };
  Attachment: { input: string; output: string };
  Currency: { input: string; output: string };
  Date: { input: string; output: string };
  DateTime: { input: string; output: string };
  EmailAddress: { input: string; output: string };
  EthereumAddress: { input: string; output: string };
  OID: { input: string; output: string };
  OLabel: { input: string; output: string };
  PHID: { input: string; output: string };
  URL: { input: string; output: string };
  Unknown: { input: unknown; output: unknown };
  Upload: { input: File; output: File };
};

export type AddColumnInput = {
  key: Scalars["String"]["input"];
  label?: InputMaybe<Scalars["String"]["input"]>;
};

export type AddRowInput = {
  cells: Array<RowCellInput>;
  extractedAt?: InputMaybe<Scalars["DateTime"]["input"]>;
  id: Scalars["OID"]["input"];
  model?: InputMaybe<Scalars["String"]["input"]>;
  rawResponse?: InputMaybe<Scalars["String"]["input"]>;
  sourceName?: InputMaybe<Scalars["String"]["input"]>;
};

export type ApproveRowInput = {
  reviewedAt: Scalars["DateTime"]["input"];
  rowId: Scalars["OID"]["input"];
};

export type CellSource = "AI" | "AI_CORRECTED" | "HUMAN";

export type ColumnInput = {
  key: Scalars["String"]["input"];
  label?: InputMaybe<Scalars["String"]["input"]>;
};

export type DataExtractionState = {
  columns: Array<ExtractionColumn>;
  documentType: Maybe<Scalars["String"]["output"]>;
  name: Maybe<Scalars["String"]["output"]>;
  rows: Array<ExtractionRow>;
};

export type ExtractionCell = {
  columnKey: Scalars["String"]["output"];
  confidence: Maybe<Scalars["Float"]["output"]>;
  source: CellSource;
  value: Maybe<Scalars["String"]["output"]>;
};

export type ExtractionColumn = {
  key: Scalars["String"]["output"];
  label: Maybe<Scalars["String"]["output"]>;
};

export type ExtractionRow = {
  cells: Array<ExtractionCell>;
  error: Maybe<Scalars["String"]["output"]>;
  extractedAt: Maybe<Scalars["DateTime"]["output"]>;
  id: Scalars["OID"]["output"];
  model: Maybe<Scalars["String"]["output"]>;
  rawResponse: Maybe<Scalars["String"]["output"]>;
  reviewedAt: Maybe<Scalars["DateTime"]["output"]>;
  sourceName: Maybe<Scalars["String"]["output"]>;
  status: RowStatus;
};

export type RejectRowInput = {
  rowId: Scalars["OID"]["input"];
};

export type RemoveColumnInput = {
  key: Scalars["String"]["input"];
};

export type RemoveRowInput = {
  rowId: Scalars["OID"]["input"];
};

export type RowCellInput = {
  columnKey: Scalars["String"]["input"];
  confidence?: InputMaybe<Scalars["Float"]["input"]>;
  value?: InputMaybe<Scalars["String"]["input"]>;
};

export type RowStatus = "APPROVED" | "EXTRACTED" | "REJECTED";

export type SetColumnsInput = {
  columns: Array<ColumnInput>;
};

export type SetDocumentTypeInput = {
  documentType?: InputMaybe<Scalars["String"]["input"]>;
};

export type SetRowErrorInput = {
  error: Scalars["String"]["input"];
  rowId: Scalars["OID"]["input"];
};

export type SetTableNameInput = {
  name: Scalars["String"]["input"];
};

export type UpdateCellInput = {
  columnKey: Scalars["String"]["input"];
  rowId: Scalars["OID"]["input"];
  value?: InputMaybe<Scalars["String"]["input"]>;
};

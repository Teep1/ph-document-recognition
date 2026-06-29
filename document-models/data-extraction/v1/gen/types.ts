/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import type { PHBaseState, PHDocument } from "document-model";
import type { DataExtractionAction } from "./actions.js";
import type { DataExtractionState as DataExtractionGlobalState } from "./schema/types.js";

type DataExtractionLocalState = Record<PropertyKey, never>;

type DataExtractionPHState = PHBaseState & {
  global: DataExtractionGlobalState;
  local: DataExtractionLocalState;
};
type DataExtractionDocument = PHDocument<DataExtractionPHState>;

export * from "./schema/types.js";

export type {
  DataExtractionAction,
  DataExtractionDocument,
  DataExtractionGlobalState,
  DataExtractionLocalState,
  DataExtractionPHState,
};

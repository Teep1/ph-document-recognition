/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import type { DocumentModelUtils } from "document-model";
import {
  baseCreateDocument,
  baseLoadFromInput,
  baseSaveToFileHandle,
  defaultBaseState,
} from "document-model";
import {
  assertIsDataExtractionDocument,
  assertIsDataExtractionState,
  isDataExtractionDocument,
  isDataExtractionState,
} from "./document-schema.js";
import { dataExtractionDocumentType } from "./document-type.js";
import { reducer } from "./reducer.js";
import type {
  DataExtractionGlobalState,
  DataExtractionLocalState,
  DataExtractionPHState,
} from "./types.js";

export const initialGlobalState: DataExtractionGlobalState = {
  name: null,
  documentType: null,
  columns: [],
  rows: [],
};
export const initialLocalState: DataExtractionLocalState = {};

export const utils: DocumentModelUtils<DataExtractionPHState> = {
  fileExtension: ".dex",
  createState(state) {
    return {
      ...defaultBaseState(),
      global: { ...initialGlobalState, ...state?.global },
      local: { ...initialLocalState, ...state?.local },
    };
  },
  createDocument(state) {
    return baseCreateDocument(
      utils.createState,
      state,
      dataExtractionDocumentType,
    );
  },
  saveToFileHandle(document, input) {
    return baseSaveToFileHandle(document, input);
  },
  loadFromInput(input) {
    return baseLoadFromInput(input, reducer);
  },
  isStateOfType(state) {
    return isDataExtractionState(state);
  },
  assertIsStateOfType(state) {
    return assertIsDataExtractionState(state);
  },
  isDocumentOfType(document) {
    return isDataExtractionDocument(document);
  },
  assertIsDocumentOfType(document) {
    return assertIsDataExtractionDocument(document);
  },
};

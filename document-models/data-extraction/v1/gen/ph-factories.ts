/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 * Factory methods for creating DataExtractionDocument instances
 */
import type { PHAuthState, PHBaseState, PHDocumentState } from "document-model";
import { createBaseState, defaultBaseState } from "document-model";
import type {
  DataExtractionDocument,
  DataExtractionGlobalState,
  DataExtractionLocalState,
  DataExtractionPHState,
} from "./types.js";
import { utils } from "./utils.js";

export function defaultGlobalState(): DataExtractionGlobalState {
  return { name: null, documentType: null, columns: [], rows: [] };
}

export function defaultLocalState(): DataExtractionLocalState {
  return {};
}

export function defaultPHState(): DataExtractionPHState {
  return {
    ...defaultBaseState(),
    global: defaultGlobalState(),
    local: defaultLocalState(),
  };
}

export function createGlobalState(
  state?: Partial<DataExtractionGlobalState>,
): DataExtractionGlobalState {
  return {
    ...defaultGlobalState(),
    ...(state || {}),
  };
}

export function createLocalState(
  state?: Partial<DataExtractionLocalState>,
): DataExtractionLocalState {
  return {
    ...defaultLocalState(),
    ...(state || {}),
  } as DataExtractionLocalState;
}

export function createState(
  baseState?: Partial<PHBaseState>,
  globalState?: Partial<DataExtractionGlobalState>,
  localState?: Partial<DataExtractionLocalState>,
): DataExtractionPHState {
  return {
    ...createBaseState(baseState?.auth, baseState?.document),
    global: createGlobalState(globalState),
    local: createLocalState(localState),
  };
}

/**
 * Creates a DataExtractionDocument with custom global and local state
 * This properly handles the PHBaseState requirements while allowing
 * document-specific state to be set.
 */
export function createDataExtractionDocument(
  state?: Partial<{
    auth?: Partial<PHAuthState>;
    document?: Partial<PHDocumentState>;
    global?: Partial<DataExtractionGlobalState>;
    local?: Partial<DataExtractionLocalState>;
  }>,
): DataExtractionDocument {
  const document = utils.createDocument(
    state
      ? createState(
          createBaseState(state.auth, state.document),
          state.global,
          state.local,
        )
      : undefined,
  );

  return document;
}

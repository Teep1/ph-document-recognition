/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import {
  BaseDocumentHeaderSchema,
  BaseDocumentStateSchema,
} from "document-model";
import { z } from "zod";
import { dataExtractionDocumentType } from "./document-type.js";
import { DataExtractionStateSchema } from "./schema/zod.js";
import type { DataExtractionDocument, DataExtractionPHState } from "./types.js";

/** Schema for validating the header object of a DataExtraction document */
export const DataExtractionDocumentHeaderSchema =
  BaseDocumentHeaderSchema.extend({
    documentType: z.literal(dataExtractionDocumentType),
  });

/** Schema for validating the state object of a DataExtraction document */
export const DataExtractionPHStateSchema = BaseDocumentStateSchema.extend({
  global: DataExtractionStateSchema(),
});

export const DataExtractionDocumentSchema = z.object({
  header: DataExtractionDocumentHeaderSchema,
  state: DataExtractionPHStateSchema,
  initialState: DataExtractionPHStateSchema,
});

/** Simple helper function to check if a state object is a DataExtraction document state object */
export function isDataExtractionState(
  state: unknown,
): state is DataExtractionPHState {
  return DataExtractionPHStateSchema.safeParse(state).success;
}

/** Simple helper function to assert that a document state object is a DataExtraction document state object */
export function assertIsDataExtractionState(
  state: unknown,
): asserts state is DataExtractionPHState {
  DataExtractionPHStateSchema.parse(state);
}

/** Simple helper function to check if a document is a DataExtraction document */
export function isDataExtractionDocument(
  document: unknown,
): document is DataExtractionDocument {
  return DataExtractionDocumentSchema.safeParse(document).success;
}

/** Simple helper function to assert that a document is a DataExtraction document */
export function assertIsDataExtractionDocument(
  document: unknown,
): asserts document is DataExtractionDocument {
  DataExtractionDocumentSchema.parse(document);
}

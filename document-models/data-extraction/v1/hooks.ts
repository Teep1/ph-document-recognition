/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import type { DocumentDispatch } from "@powerhousedao/reactor-browser";
import {
  useDocumentById,
  useDocumentsInSelectedDrive,
  useDocumentsInSelectedFolder,
  useSelectedDocument,
} from "@powerhousedao/reactor-browser";
import type {
  DataExtractionAction,
  DataExtractionDocument,
} from "document-models/data-extraction/v1";
import {
  assertIsDataExtractionDocument,
  isDataExtractionDocument,
} from "./gen/document-schema.js";

/** Hook to get a DataExtraction document by its id */
export function useDataExtractionDocumentById(
  documentId: string | null | undefined,
):
  | [DataExtractionDocument, DocumentDispatch<DataExtractionAction>]
  | [undefined, undefined] {
  const [document, dispatch] = useDocumentById(documentId);
  if (!isDataExtractionDocument(document)) return [undefined, undefined];
  return [document, dispatch];
}

/** Hook to get the selected DataExtraction document */
export function useSelectedDataExtractionDocument(): [
  DataExtractionDocument,
  DocumentDispatch<DataExtractionAction>,
] {
  const [document, dispatch] = useSelectedDocument();

  assertIsDataExtractionDocument(document);
  return [document, dispatch] as const;
}

/** Hook to get all DataExtraction documents in the selected drive */
export function useDataExtractionDocumentsInSelectedDrive() {
  const documentsInSelectedDrive = useDocumentsInSelectedDrive();
  return documentsInSelectedDrive?.filter(isDataExtractionDocument);
}

/** Hook to get all DataExtraction documents in the selected folder */
export function useDataExtractionDocumentsInSelectedFolder() {
  const documentsInSelectedFolder = useDocumentsInSelectedFolder();
  return documentsInSelectedFolder?.filter(isDataExtractionDocument);
}

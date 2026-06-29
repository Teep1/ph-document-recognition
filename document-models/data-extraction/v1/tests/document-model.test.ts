/**
 * This is a scaffold file meant for customization:
 * - change it by adding new tests or modifying the existing ones
 */
/**
 * This is a scaffold file meant for customization:
 * - change it by adding new tests or modifying the existing ones
 */

import {
  assertIsDataExtractionDocument,
  assertIsDataExtractionState,
  dataExtractionDocumentType,
  initialGlobalState,
  initialLocalState,
  isDataExtractionDocument,
  isDataExtractionState,
  utils,
} from "document-models/data-extraction/v1";
import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

describe("DataExtraction Document Model", () => {
  it("should create a new DataExtraction document", () => {
    const document = utils.createDocument();

    expect(document).toBeDefined();
    expect(document.header.documentType).toBe(dataExtractionDocumentType);
  });

  it("should create a new DataExtraction document with a valid initial state", () => {
    const document = utils.createDocument();
    expect(document.state.global).toStrictEqual(initialGlobalState);
    expect(document.state.local).toStrictEqual(initialLocalState);
    expect(isDataExtractionDocument(document)).toBe(true);
    expect(isDataExtractionState(document.state)).toBe(true);
  });
  it("should reject a document that is not a DataExtraction document", () => {
    const wrongDocumentType = utils.createDocument();
    wrongDocumentType.header.documentType = "the-wrong-thing-1234";
    try {
      expect(assertIsDataExtractionDocument(wrongDocumentType)).toThrow();
      expect(isDataExtractionDocument(wrongDocumentType)).toBe(false);
    } catch (error) {
      expect(error).toBeInstanceOf(ZodError);
    }
  });
  const wrongState = utils.createDocument();
  // @ts-expect-error - we are testing the error case
  wrongState.state.global = {
    ...{ notWhat: "you want" },
  };
  try {
    expect(isDataExtractionState(wrongState.state)).toBe(false);
    expect(assertIsDataExtractionState(wrongState.state)).toThrow();
    expect(isDataExtractionDocument(wrongState)).toBe(false);
    expect(assertIsDataExtractionDocument(wrongState)).toThrow();
  } catch (error) {
    expect(error).toBeInstanceOf(ZodError);
  }

  const wrongInitialState = utils.createDocument();
  // @ts-expect-error - we are testing the error case
  wrongInitialState.initialState.global = {
    ...{ notWhat: "you want" },
  };
  try {
    expect(isDataExtractionState(wrongInitialState.state)).toBe(false);
    expect(assertIsDataExtractionState(wrongInitialState.state)).toThrow();
    expect(isDataExtractionDocument(wrongInitialState)).toBe(false);
    expect(assertIsDataExtractionDocument(wrongInitialState)).toThrow();
  } catch (error) {
    expect(error).toBeInstanceOf(ZodError);
  }

  const missingIdInHeader = utils.createDocument();
  // @ts-expect-error - we are testing the error case
  delete missingIdInHeader.header.id;
  try {
    expect(isDataExtractionDocument(missingIdInHeader)).toBe(false);
    expect(assertIsDataExtractionDocument(missingIdInHeader)).toThrow();
  } catch (error) {
    expect(error).toBeInstanceOf(ZodError);
  }

  const missingNameInHeader = utils.createDocument();
  // @ts-expect-error - we are testing the error case
  delete missingNameInHeader.header.name;
  try {
    expect(isDataExtractionDocument(missingNameInHeader)).toBe(false);
    expect(assertIsDataExtractionDocument(missingNameInHeader)).toThrow();
  } catch (error) {
    expect(error).toBeInstanceOf(ZodError);
  }

  const missingCreatedAtUtcIsoInHeader = utils.createDocument();
  // @ts-expect-error - we are testing the error case
  delete missingCreatedAtUtcIsoInHeader.header.createdAtUtcIso;
  try {
    expect(isDataExtractionDocument(missingCreatedAtUtcIsoInHeader)).toBe(
      false,
    );
    expect(
      assertIsDataExtractionDocument(missingCreatedAtUtcIsoInHeader),
    ).toThrow();
  } catch (error) {
    expect(error).toBeInstanceOf(ZodError);
  }

  const missingLastModifiedAtUtcIsoInHeader = utils.createDocument();
  // @ts-expect-error - we are testing the error case
  delete missingLastModifiedAtUtcIsoInHeader.header.lastModifiedAtUtcIso;
  try {
    expect(isDataExtractionDocument(missingLastModifiedAtUtcIsoInHeader)).toBe(
      false,
    );
    expect(
      assertIsDataExtractionDocument(missingLastModifiedAtUtcIsoInHeader),
    ).toThrow();
  } catch (error) {
    expect(error).toBeInstanceOf(ZodError);
  }
});

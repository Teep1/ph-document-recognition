/* eslint-disable @typescript-eslint/no-empty-object-type */
/* eslint-disable @typescript-eslint/no-unused-vars */
import * as z from "zod";
import type {
  AddColumnInput,
  AddRowInput,
  ApproveRowInput,
  CellSource,
  ColumnInput,
  DataExtractionState,
  ExtractionCell,
  ExtractionColumn,
  ExtractionRow,
  RejectRowInput,
  RemoveColumnInput,
  RemoveRowInput,
  RowCellInput,
  RowStatus,
  SetColumnsInput,
  SetDocumentTypeInput,
  SetRowErrorInput,
  SetTableNameInput,
  UpdateCellInput,
} from "./types.js";

type Properties<T> = Required<{
  [K in keyof T]: z.ZodType<T[K]>;
}>;

type definedNonNullAny = {};

export const isDefinedNonNullAny = (v: any): v is definedNonNullAny =>
  v !== undefined && v !== null;

export const definedNonNullAnySchema = z
  .any()
  .refine((v) => isDefinedNonNullAny(v));

export const CellSourceSchema = z.enum(["AI", "AI_CORRECTED", "HUMAN"]);

export const RowStatusSchema = z.enum(["APPROVED", "EXTRACTED", "REJECTED"]);

export function AddColumnInputSchema(): z.ZodObject<
  Properties<AddColumnInput>
> {
  return z.object({
    key: z.string(),
    label: z.string().nullish(),
  });
}

export function AddRowInputSchema(): z.ZodObject<Properties<AddRowInput>> {
  return z.object({
    cells: z.array(z.lazy(() => RowCellInputSchema())),
    extractedAt: z.iso.datetime().nullish(),
    id: z.string(),
    model: z.string().nullish(),
    rawResponse: z.string().nullish(),
    sourceName: z.string().nullish(),
  });
}

export function ApproveRowInputSchema(): z.ZodObject<
  Properties<ApproveRowInput>
> {
  return z.object({
    reviewedAt: z.iso.datetime(),
    rowId: z.string(),
  });
}

export function ColumnInputSchema(): z.ZodObject<Properties<ColumnInput>> {
  return z.object({
    key: z.string(),
    label: z.string().nullish(),
  });
}

export function DataExtractionStateSchema(): z.ZodObject<
  Properties<DataExtractionState>
> {
  return z.object({
    __typename: z.literal("DataExtractionState").optional(),
    columns: z.array(z.lazy(() => ExtractionColumnSchema())),
    documentType: z.string().nullish(),
    name: z.string().nullish(),
    rows: z.array(z.lazy(() => ExtractionRowSchema())),
  });
}

export function ExtractionCellSchema(): z.ZodObject<
  Properties<ExtractionCell>
> {
  return z.object({
    __typename: z.literal("ExtractionCell").optional(),
    columnKey: z.string(),
    confidence: z.number().nullish(),
    source: CellSourceSchema,
    value: z.string().nullish(),
  });
}

export function ExtractionColumnSchema(): z.ZodObject<
  Properties<ExtractionColumn>
> {
  return z.object({
    __typename: z.literal("ExtractionColumn").optional(),
    key: z.string(),
    label: z.string().nullish(),
  });
}

export function ExtractionRowSchema(): z.ZodObject<Properties<ExtractionRow>> {
  return z.object({
    __typename: z.literal("ExtractionRow").optional(),
    cells: z.array(z.lazy(() => ExtractionCellSchema())),
    error: z.string().nullish(),
    extractedAt: z.iso.datetime().nullish(),
    id: z.string(),
    model: z.string().nullish(),
    rawResponse: z.string().nullish(),
    reviewedAt: z.iso.datetime().nullish(),
    sourceName: z.string().nullish(),
    status: RowStatusSchema,
  });
}

export function RejectRowInputSchema(): z.ZodObject<
  Properties<RejectRowInput>
> {
  return z.object({
    rowId: z.string(),
  });
}

export function RemoveColumnInputSchema(): z.ZodObject<
  Properties<RemoveColumnInput>
> {
  return z.object({
    key: z.string(),
  });
}

export function RemoveRowInputSchema(): z.ZodObject<
  Properties<RemoveRowInput>
> {
  return z.object({
    rowId: z.string(),
  });
}

export function RowCellInputSchema(): z.ZodObject<Properties<RowCellInput>> {
  return z.object({
    columnKey: z.string(),
    confidence: z.number().nullish(),
    value: z.string().nullish(),
  });
}

export function SetColumnsInputSchema(): z.ZodObject<
  Properties<SetColumnsInput>
> {
  return z.object({
    columns: z.array(z.lazy(() => ColumnInputSchema())),
  });
}

export function SetDocumentTypeInputSchema(): z.ZodObject<
  Properties<SetDocumentTypeInput>
> {
  return z.object({
    documentType: z.string().nullish(),
  });
}

export function SetRowErrorInputSchema(): z.ZodObject<
  Properties<SetRowErrorInput>
> {
  return z.object({
    error: z.string(),
    rowId: z.string(),
  });
}

export function SetTableNameInputSchema(): z.ZodObject<
  Properties<SetTableNameInput>
> {
  return z.object({
    name: z.string(),
  });
}

export function UpdateCellInputSchema(): z.ZodObject<
  Properties<UpdateCellInput>
> {
  return z.object({
    columnKey: z.string(),
    rowId: z.string(),
    value: z.string().nullish(),
  });
}

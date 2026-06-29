/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import { createAction } from "document-model";
import {
  AddColumnInputSchema,
  AddRowInputSchema,
  ApproveRowInputSchema,
  RejectRowInputSchema,
  RemoveColumnInputSchema,
  RemoveRowInputSchema,
  SetColumnsInputSchema,
  SetDocumentTypeInputSchema,
  SetRowErrorInputSchema,
  SetTableNameInputSchema,
  UpdateCellInputSchema,
} from "../schema/zod.js";
import type {
  AddColumnInput,
  AddRowInput,
  ApproveRowInput,
  RejectRowInput,
  RemoveColumnInput,
  RemoveRowInput,
  SetColumnsInput,
  SetDocumentTypeInput,
  SetRowErrorInput,
  SetTableNameInput,
  UpdateCellInput,
} from "../types.js";
import type {
  AddColumnAction,
  AddRowAction,
  ApproveRowAction,
  RejectRowAction,
  RemoveColumnAction,
  RemoveRowAction,
  SetColumnsAction,
  SetDocumentTypeAction,
  SetRowErrorAction,
  SetTableNameAction,
  UpdateCellAction,
} from "./actions.js";

export const setTableName = (input: SetTableNameInput) =>
  createAction<SetTableNameAction>(
    "SET_TABLE_NAME",
    { ...input },
    undefined,
    SetTableNameInputSchema,
    "global",
  );

export const setDocumentType = (input: SetDocumentTypeInput) =>
  createAction<SetDocumentTypeAction>(
    "SET_DOCUMENT_TYPE",
    { ...input },
    undefined,
    SetDocumentTypeInputSchema,
    "global",
  );

export const setColumns = (input: SetColumnsInput) =>
  createAction<SetColumnsAction>(
    "SET_COLUMNS",
    { ...input },
    undefined,
    SetColumnsInputSchema,
    "global",
  );

export const addColumn = (input: AddColumnInput) =>
  createAction<AddColumnAction>(
    "ADD_COLUMN",
    { ...input },
    undefined,
    AddColumnInputSchema,
    "global",
  );

export const removeColumn = (input: RemoveColumnInput) =>
  createAction<RemoveColumnAction>(
    "REMOVE_COLUMN",
    { ...input },
    undefined,
    RemoveColumnInputSchema,
    "global",
  );

export const addRow = (input: AddRowInput) =>
  createAction<AddRowAction>(
    "ADD_ROW",
    { ...input },
    undefined,
    AddRowInputSchema,
    "global",
  );

export const updateCell = (input: UpdateCellInput) =>
  createAction<UpdateCellAction>(
    "UPDATE_CELL",
    { ...input },
    undefined,
    UpdateCellInputSchema,
    "global",
  );

export const approveRow = (input: ApproveRowInput) =>
  createAction<ApproveRowAction>(
    "APPROVE_ROW",
    { ...input },
    undefined,
    ApproveRowInputSchema,
    "global",
  );

export const rejectRow = (input: RejectRowInput) =>
  createAction<RejectRowAction>(
    "REJECT_ROW",
    { ...input },
    undefined,
    RejectRowInputSchema,
    "global",
  );

export const removeRow = (input: RemoveRowInput) =>
  createAction<RemoveRowAction>(
    "REMOVE_ROW",
    { ...input },
    undefined,
    RemoveRowInputSchema,
    "global",
  );

export const setRowError = (input: SetRowErrorInput) =>
  createAction<SetRowErrorAction>(
    "SET_ROW_ERROR",
    { ...input },
    undefined,
    SetRowErrorInputSchema,
    "global",
  );

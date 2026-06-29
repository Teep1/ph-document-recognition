/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import type { Action } from "document-model";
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

export type SetTableNameAction = Action & {
  type: "SET_TABLE_NAME";
  input: SetTableNameInput;
};
export type SetDocumentTypeAction = Action & {
  type: "SET_DOCUMENT_TYPE";
  input: SetDocumentTypeInput;
};
export type SetColumnsAction = Action & {
  type: "SET_COLUMNS";
  input: SetColumnsInput;
};
export type AddColumnAction = Action & {
  type: "ADD_COLUMN";
  input: AddColumnInput;
};
export type RemoveColumnAction = Action & {
  type: "REMOVE_COLUMN";
  input: RemoveColumnInput;
};
export type AddRowAction = Action & { type: "ADD_ROW"; input: AddRowInput };
export type UpdateCellAction = Action & {
  type: "UPDATE_CELL";
  input: UpdateCellInput;
};
export type ApproveRowAction = Action & {
  type: "APPROVE_ROW";
  input: ApproveRowInput;
};
export type RejectRowAction = Action & {
  type: "REJECT_ROW";
  input: RejectRowInput;
};
export type RemoveRowAction = Action & {
  type: "REMOVE_ROW";
  input: RemoveRowInput;
};
export type SetRowErrorAction = Action & {
  type: "SET_ROW_ERROR";
  input: SetRowErrorInput;
};

export type DataExtractionExtractionAction =
  | SetTableNameAction
  | SetDocumentTypeAction
  | SetColumnsAction
  | AddColumnAction
  | RemoveColumnAction
  | AddRowAction
  | UpdateCellAction
  | ApproveRowAction
  | RejectRowAction
  | RemoveRowAction
  | SetRowErrorAction;

/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import { type SignalDispatch } from "document-model";
import type { DataExtractionGlobalState } from "../types.js";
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

export interface DataExtractionExtractionOperations {
  setTableNameOperation: (
    state: DataExtractionGlobalState,
    action: SetTableNameAction,
    dispatch?: SignalDispatch,
  ) => void;
  setDocumentTypeOperation: (
    state: DataExtractionGlobalState,
    action: SetDocumentTypeAction,
    dispatch?: SignalDispatch,
  ) => void;
  setColumnsOperation: (
    state: DataExtractionGlobalState,
    action: SetColumnsAction,
    dispatch?: SignalDispatch,
  ) => void;
  addColumnOperation: (
    state: DataExtractionGlobalState,
    action: AddColumnAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeColumnOperation: (
    state: DataExtractionGlobalState,
    action: RemoveColumnAction,
    dispatch?: SignalDispatch,
  ) => void;
  addRowOperation: (
    state: DataExtractionGlobalState,
    action: AddRowAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateCellOperation: (
    state: DataExtractionGlobalState,
    action: UpdateCellAction,
    dispatch?: SignalDispatch,
  ) => void;
  approveRowOperation: (
    state: DataExtractionGlobalState,
    action: ApproveRowAction,
    dispatch?: SignalDispatch,
  ) => void;
  rejectRowOperation: (
    state: DataExtractionGlobalState,
    action: RejectRowAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeRowOperation: (
    state: DataExtractionGlobalState,
    action: RemoveRowAction,
    dispatch?: SignalDispatch,
  ) => void;
  setRowErrorOperation: (
    state: DataExtractionGlobalState,
    action: SetRowErrorAction,
    dispatch?: SignalDispatch,
  ) => void;
}

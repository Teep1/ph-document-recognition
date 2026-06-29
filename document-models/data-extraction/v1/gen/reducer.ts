/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import type { Reducer, StateReducer } from "document-model";
import { createReducer, isDocumentAction } from "document-model";
import type { DataExtractionPHState } from "document-models/data-extraction/v1";

import { dataExtractionExtractionOperations } from "../src/reducers/extraction.js";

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
} from "./schema/zod.js";

const stateReducer: StateReducer<DataExtractionPHState> = (
  state,
  action,
  dispatch,
) => {
  if (isDocumentAction(action)) {
    return state;
  }
  switch (action.type) {
    case "SET_TABLE_NAME": {
      SetTableNameInputSchema().parse(action.input);

      dataExtractionExtractionOperations.setTableNameOperation(
        (state as any)[action.scope],
        action as any,
        dispatch,
      );

      break;
    }

    case "SET_DOCUMENT_TYPE": {
      SetDocumentTypeInputSchema().parse(action.input);

      dataExtractionExtractionOperations.setDocumentTypeOperation(
        (state as any)[action.scope],
        action as any,
        dispatch,
      );

      break;
    }

    case "SET_COLUMNS": {
      SetColumnsInputSchema().parse(action.input);

      dataExtractionExtractionOperations.setColumnsOperation(
        (state as any)[action.scope],
        action as any,
        dispatch,
      );

      break;
    }

    case "ADD_COLUMN": {
      AddColumnInputSchema().parse(action.input);

      dataExtractionExtractionOperations.addColumnOperation(
        (state as any)[action.scope],
        action as any,
        dispatch,
      );

      break;
    }

    case "REMOVE_COLUMN": {
      RemoveColumnInputSchema().parse(action.input);

      dataExtractionExtractionOperations.removeColumnOperation(
        (state as any)[action.scope],
        action as any,
        dispatch,
      );

      break;
    }

    case "ADD_ROW": {
      AddRowInputSchema().parse(action.input);

      dataExtractionExtractionOperations.addRowOperation(
        (state as any)[action.scope],
        action as any,
        dispatch,
      );

      break;
    }

    case "UPDATE_CELL": {
      UpdateCellInputSchema().parse(action.input);

      dataExtractionExtractionOperations.updateCellOperation(
        (state as any)[action.scope],
        action as any,
        dispatch,
      );

      break;
    }

    case "APPROVE_ROW": {
      ApproveRowInputSchema().parse(action.input);

      dataExtractionExtractionOperations.approveRowOperation(
        (state as any)[action.scope],
        action as any,
        dispatch,
      );

      break;
    }

    case "REJECT_ROW": {
      RejectRowInputSchema().parse(action.input);

      dataExtractionExtractionOperations.rejectRowOperation(
        (state as any)[action.scope],
        action as any,
        dispatch,
      );

      break;
    }

    case "REMOVE_ROW": {
      RemoveRowInputSchema().parse(action.input);

      dataExtractionExtractionOperations.removeRowOperation(
        (state as any)[action.scope],
        action as any,
        dispatch,
      );

      break;
    }

    case "SET_ROW_ERROR": {
      SetRowErrorInputSchema().parse(action.input);

      dataExtractionExtractionOperations.setRowErrorOperation(
        (state as any)[action.scope],
        action as any,
        dispatch,
      );

      break;
    }

    default:
      return state;
  }
};

export const reducer: Reducer<DataExtractionPHState> =
  createReducer(stateReducer);

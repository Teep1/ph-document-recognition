export type ErrorCode =
  | "DuplicateColumnError"
  | "ColumnNotFoundError"
  | "DuplicateRowError"
  | "RowNotFoundError"
  | "ApproveRowNotFoundError"
  | "RejectRowNotFoundError"
  | "RemoveRowNotFoundError"
  | "SetErrorRowNotFoundError";

export interface ReducerError {
  errorCode: ErrorCode;
}

export class DuplicateColumnError extends Error implements ReducerError {
  errorCode = "DuplicateColumnError" as ErrorCode;
  constructor(message = "DuplicateColumnError") {
    super(message);
  }
}

export class ColumnNotFoundError extends Error implements ReducerError {
  errorCode = "ColumnNotFoundError" as ErrorCode;
  constructor(message = "ColumnNotFoundError") {
    super(message);
  }
}

export class DuplicateRowError extends Error implements ReducerError {
  errorCode = "DuplicateRowError" as ErrorCode;
  constructor(message = "DuplicateRowError") {
    super(message);
  }
}

export class RowNotFoundError extends Error implements ReducerError {
  errorCode = "RowNotFoundError" as ErrorCode;
  constructor(message = "RowNotFoundError") {
    super(message);
  }
}

export class ApproveRowNotFoundError extends Error implements ReducerError {
  errorCode = "ApproveRowNotFoundError" as ErrorCode;
  constructor(message = "ApproveRowNotFoundError") {
    super(message);
  }
}

export class RejectRowNotFoundError extends Error implements ReducerError {
  errorCode = "RejectRowNotFoundError" as ErrorCode;
  constructor(message = "RejectRowNotFoundError") {
    super(message);
  }
}

export class RemoveRowNotFoundError extends Error implements ReducerError {
  errorCode = "RemoveRowNotFoundError" as ErrorCode;
  constructor(message = "RemoveRowNotFoundError") {
    super(message);
  }
}

export class SetErrorRowNotFoundError extends Error implements ReducerError {
  errorCode = "SetErrorRowNotFoundError" as ErrorCode;
  constructor(message = "SetErrorRowNotFoundError") {
    super(message);
  }
}

export const errors = {
  AddColumn: { DuplicateColumnError },
  RemoveColumn: { ColumnNotFoundError },
  AddRow: { DuplicateRowError },
  UpdateCell: { RowNotFoundError },
  ApproveRow: { ApproveRowNotFoundError },
  RejectRow: { RejectRowNotFoundError },
  RemoveRow: { RemoveRowNotFoundError },
  SetRowError: { SetErrorRowNotFoundError },
};

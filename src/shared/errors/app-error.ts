import type { ErrorCode } from "./error-codes";

export class AppError extends Error {
  public readonly code: ErrorCode;

  constructor(
    code: ErrorCode,
    message: string,
    options?: ErrorOptions
  ) {
    super(message, options);

    this.name = "AppError";
    this.code = code;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}
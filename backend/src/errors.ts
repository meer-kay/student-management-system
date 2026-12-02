export class AppError extends Error {
  readonly status: number;
  readonly details?: Record<string, string>;

  constructor(message: string, status: number, details?: Record<string, string>) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.details = details;
  }
}

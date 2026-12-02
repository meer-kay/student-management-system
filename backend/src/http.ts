export function ok<T>(data: T, message?: string, meta?: unknown) {
  return {
    success: true as const,
    data,
    ...(message ? { message } : {}),
    ...(meta ? { meta } : {}),
  };
}

export function fail(message: string, details?: Record<string, string>) {
  return {
    success: false as const,
    error: {
      message,
      ...(details ? { details } : {}),
    },
  };
}

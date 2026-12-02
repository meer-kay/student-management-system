import type { ListResponse, Student, StudentInput, StudentResponse } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  readonly status: number;
  readonly details?: Record<string, string>;

  constructor(message: string, status: number, details?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

type ErrorBody = {
  success?: boolean;
  error?: {
    message?: string;
    details?: Record<string, string>;
  };
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError("The API is unreachable. Start the backend with npm run dev.", 0);
  }

  let body: ErrorBody | null = null;
  try {
    body = (await response.json()) as ErrorBody;
  } catch {
    body = null;
  }

  if (!response.ok || !body || body.success === false) {
    throw new ApiError(
      body?.error?.message ?? "The request failed.",
      response.status,
      body?.error?.details,
    );
  }

  return body as T;
}

export type StudentQuery = {
  search?: string;
  status?: "Active" | "Inactive";
  page: number;
  sortBy: "name" | "createdAt";
  sortOrder: "asc" | "desc";
};

export function getStudents(query: StudentQuery) {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: "8",
    sortBy: query.sortBy,
    sortOrder: query.sortOrder,
  });

  if (query.search) params.set("search", query.search);
  if (query.status) params.set("status", query.status);

  return request<ListResponse>(`/api/students?${params.toString()}`);
}

export function getStudent(id: string) {
  return request<StudentResponse>(`/api/students/${id}`);
}

export function createStudent(input: StudentInput) {
  return request<StudentResponse>("/api/students", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateStudent(id: string, input: StudentInput) {
  return request<StudentResponse>(`/api/students/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function deleteStudent(id: string) {
  return request<{ success: true; data: { id: string }; message?: string }>(`/api/students/${id}`, {
    method: "DELETE",
  });
}

export type { Student };

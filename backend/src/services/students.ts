import type { PostgrestError } from "@supabase/supabase-js";
import { AppError } from "../errors.js";
import { getSupabase } from "../supabase.js";
import type { ListQuery, StudentBody } from "../validators/student.js";

export type StudentStatus = "Active" | "Inactive";

export type Student = {
  id: string;
  name: string;
  email: string;
  phone: string;
  class: string;
  status: StudentStatus;
  createdAt: string;
  updatedAt: string;
};

type StudentRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  class: string;
  status: StudentStatus;
  created_at: string;
  updated_at: string;
};

export type StudentList = {
  students: Student[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    stats: {
      total: number;
      active: number;
      inactive: number;
    };
  };
};

function toStudent(row: StudentRow): Student {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    class: row.class,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function raiseDatabaseError(error: PostgrestError): never {
  console.error("Supabase error", error.code, error.message);

  if (error.code === "23505") {
    throw new AppError("A student with this email already exists.", 409, {
      email: "This email is already in use.",
    });
  }

  if (error.code === "PGRST205" || error.code === "42P01") {
    throw new AppError(
      "The students table is missing. Apply supabase/migrations/20261202120000_create_students.sql in the Supabase SQL editor.",
      500,
    );
  }

  throw new AppError("The database request failed.", 500);
}

function sanitizeSearch(value: string) {
  return value.replace(/[%_,()'"]/g, " ").replace(/\s+/g, " ").trim();
}

async function countWhere(status?: StudentStatus) {
  let query = getSupabase().from("students").select("*", { count: "exact", head: true });
  if (status) query = query.eq("status", status);
  const { count, error } = await query;
  if (error) raiseDatabaseError(error);
  return count ?? 0;
}

export async function listStudents(query: ListQuery): Promise<StudentList> {
  const supabase = getSupabase();
  const column = query.sortBy === "createdAt" ? "created_at" : "name";
  const from = (query.page - 1) * query.limit;
  const to = from + query.limit - 1;

  let rowsQuery = supabase.from("students").select("*", { count: "exact" });

  if (query.status) rowsQuery = rowsQuery.eq("status", query.status);

  const search = query.search ? sanitizeSearch(query.search) : "";
  if (search) {
    const pattern = `"%${search}%"`;
    rowsQuery = rowsQuery.or(
      ["name", "email", "phone", "class"].map((column) => `${column}.ilike.${pattern}`).join(","),
    );
  }

  rowsQuery = rowsQuery.order(column, { ascending: query.sortOrder === "asc" }).range(from, to);

  const [rowsResult, total, active, inactive] = await Promise.all([
    rowsQuery,
    countWhere(),
    countWhere("Active"),
    countWhere("Inactive"),
  ]);

  if (rowsResult.error) raiseDatabaseError(rowsResult.error);

  const filtered = rowsResult.count ?? 0;

  return {
    students: ((rowsResult.data ?? []) as StudentRow[]).map(toStudent),
    meta: {
      page: query.page,
      limit: query.limit,
      total: filtered,
      totalPages: Math.max(1, Math.ceil(filtered / query.limit)),
      stats: { total, active, inactive },
    },
  };
}

export async function getStudent(id: string): Promise<Student> {
  const { data, error } = await getSupabase().from("students").select("*").eq("id", id).maybeSingle();
  if (error) raiseDatabaseError(error);
  if (!data) throw new AppError("Student not found.", 404);
  return toStudent(data as StudentRow);
}

async function assertEmailAvailable(email: string, ignoreId?: string) {
  const { data, error } = await getSupabase().from("students").select("id").eq("email", email).maybeSingle();
  if (error) raiseDatabaseError(error);
  if (data && data.id !== ignoreId) {
    throw new AppError("A student with this email already exists.", 409, {
      email: "This email is already in use.",
    });
  }
}

export async function createStudent(input: StudentBody): Promise<Student> {
  await assertEmailAvailable(input.email);

  const { data, error } = await getSupabase()
    .from("students")
    .insert({
      name: input.name,
      email: input.email,
      phone: input.phone,
      class: input.class,
      status: input.status,
    })
    .select("*")
    .single();

  if (error) raiseDatabaseError(error);
  return toStudent(data as StudentRow);
}

export async function updateStudent(id: string, input: StudentBody): Promise<Student> {
  await getStudent(id);
  await assertEmailAvailable(input.email, id);

  const { data, error } = await getSupabase()
    .from("students")
    .update({
      name: input.name,
      email: input.email,
      phone: input.phone,
      class: input.class,
      status: input.status,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) raiseDatabaseError(error);
  return toStudent(data as StudentRow);
}

export async function deleteStudent(id: string): Promise<{ id: string }> {
  await getStudent(id);
  const { error } = await getSupabase().from("students").delete().eq("id", id);
  if (error) raiseDatabaseError(error);
  return { id };
}

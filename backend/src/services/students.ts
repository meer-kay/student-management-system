
import { Prisma, Status as PrismaStatus } from "@prisma/client";
import { AppError } from "../errors.js";
import { prisma } from "../lib/prisma.js";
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

function toStudent(row: {
  id: string;
  name: string;
  email: string;
  phone: string;
  class: string;
  status: PrismaStatus;
  createdAt: Date;
  updatedAt: Date;
}): Student {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    class: row.class,
    status: row.status === PrismaStatus.ACTIVE ? "Active" : "Inactive",
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toPrismaStatus(status: StudentStatus): PrismaStatus {
  return status === "Active"
    ? PrismaStatus.ACTIVE
    : PrismaStatus.INACTIVE;
}

function handleDatabaseError(error: unknown): never {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    throw new AppError("A student with this email already exists.", 409, {
      email: "This email is already in use.",
    });
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2025"
  ) {
    throw new AppError("Student not found.", 404);
  }

  console.error("Prisma error:", error);
  throw new AppError("The database request failed.", 500);
}

export async function listStudents(
  query: ListQuery,
): Promise<StudentList> {
  const where: Prisma.StudentWhereInput = {};

  if (query.status) {
    where.status = toPrismaStatus(query.status);
  }

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { email: { contains: query.search, mode: "insensitive" } },
      { phone: { contains: query.search, mode: "insensitive" } },
      { class: { contains: query.search, mode: "insensitive" } },
    ];
  }

  const skip = (query.page - 1) * query.limit;

  try {
    const [rows, filtered, total, active, inactive] =
      await Promise.all([
        prisma.student.findMany({
          where,
          skip,
          take: query.limit,
          orderBy: {
            [query.sortBy]: query.sortOrder,
          },
        }),
        prisma.student.count({ where }),
        prisma.student.count(),
        prisma.student.count({
          where: { status: PrismaStatus.ACTIVE },
        }),
        prisma.student.count({
          where: { status: PrismaStatus.INACTIVE },
        }),
      ]);

    return {
      students: rows.map(toStudent),
      meta: {
        page: query.page,
        limit: query.limit,
        total: filtered,
        totalPages: Math.max(
          1,
          Math.ceil(filtered / query.limit),
        ),
        stats: {
          total,
          active,
          inactive,
        },
      },
    };
  } catch (error) {
    handleDatabaseError(error);
  }
}

export async function getStudent(id: string): Promise<Student> {
  try {
    const student = await prisma.student.findUnique({
      where: { id },
    });

    if (!student) {
      throw new AppError("Student not found.", 404);
    }

    return toStudent(student);
  } catch (error) {
    if (error instanceof AppError) throw error;
    handleDatabaseError(error);
  }
}

export async function createStudent(
  input: StudentBody,
): Promise<Student> {
  try {
    const student = await prisma.student.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone,
        class: input.class,
        status: toPrismaStatus(input.status),
      },
    });

    return toStudent(student);
  } catch (error) {
    handleDatabaseError(error);
  }
}

export async function updateStudent(
  id: string,
  input: StudentBody,
): Promise<Student> {
  try {
    const student = await prisma.student.update({
      where: { id },
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone,
        class: input.class,
        status: toPrismaStatus(input.status),
      },
    });

    return toStudent(student);
  } catch (error) {
    handleDatabaseError(error);
  }
}

export async function deleteStudent(
  id: string,
): Promise<{ id: string }> {
  try {
    await prisma.student.delete({
      where: { id },
    });

    return { id };
  } catch (error) {
    handleDatabaseError(error);
  }
}

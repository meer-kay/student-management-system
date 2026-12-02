import { Router } from "express";
import { ok } from "../http.js";
import {
  createStudent,
  deleteStudent,
  getStudent,
  listStudents,
  updateStudent,
} from "../services/students.js";
import { idParamSchema, listQuerySchema, studentBodySchema } from "../validators/student.js";

export const studentsRouter = Router();

studentsRouter.get("/", async (req, res, next) => {
  try {
    const query = listQuerySchema.parse(req.query);
    const result = await listStudents(query);
    res.json(ok(result.students, undefined, result.meta));
  } catch (error) {
    next(error);
  }
});

studentsRouter.get("/:id", async (req, res, next) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const student = await getStudent(id);
    res.json(ok(student));
  } catch (error) {
    next(error);
  }
});

studentsRouter.post("/", async (req, res, next) => {
  try {
    const body = studentBodySchema.parse(req.body);
    const student = await createStudent(body);
    res.status(201).json(ok(student, "Student created."));
  } catch (error) {
    next(error);
  }
});

studentsRouter.put("/:id", async (req, res, next) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const body = studentBodySchema.parse(req.body);
    const student = await updateStudent(id, body);
    res.json(ok(student, "Student updated."));
  } catch (error) {
    next(error);
  }
});

studentsRouter.delete("/:id", async (req, res, next) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const result = await deleteStudent(id);
    res.json(ok(result, "Student deleted."));
  } catch (error) {
    next(error);
  }
});

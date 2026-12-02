import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "./errors.js";
import { getEnv } from "./env.js";
import { fail, ok } from "./http.js";
import { studentsRouter } from "./routes/students.js";

function validationDetails(error: ZodError) {
  const details: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!details[key]) details[key] = issue.message;
  }
  return details;
}

export function createApp() {
  const app = express();
  const env = getEnv();

  app.disable("x-powered-by");
  app.use(cors({ origin: env.origin }));
  app.use(express.json());

  app.use((req, res, next) => {
    const started = Date.now();
    res.on("finish", () => {
      console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms`);
    });
    next();
  });

  app.get("/health", (_req, res) => {
    res.json(
      ok({
        ok: true,
        database: env.configured ? "configured" : "missing_env",
      }),
    );
  });

  app.use("/api/students", studentsRouter);

  app.use((_req, res) => {
    res.status(404).json(fail("That route does not exist."));
  });

  const onError: ErrorRequestHandler = (error, _req, res, _next) => {
    if (error instanceof ZodError) {
      const details = validationDetails(error);
      res.status(400).json(fail("Some fields need attention.", details));
      return;
    }

    if (error instanceof AppError) {
      res.status(error.status).json(fail(error.message, error.details));
      return;
    }

    if (error instanceof SyntaxError && "body" in error) {
      res.status(400).json(fail("Request body must be valid JSON."));
      return;
    }

    console.error(error);
    res.status(500).json(fail("Something went wrong."));
  };

  app.use(onError);

  return app;
}

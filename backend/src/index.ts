import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(here, "..");
const repoRoot = path.resolve(here, "../..");

dotenv.config({ path: path.join(repoRoot, ".env") });
dotenv.config({ path: path.join(backendRoot, ".env"), override: true });

const { createApp } = await import("./app.js");
const { getEnv } = await import("./env.js");

const env = getEnv();
const app = createApp();

app.listen(env.port, () => {
  console.log(`API listening on http://localhost:${env.port}`);
  if (!env.configured) {
    console.log("Supabase env is missing. Student routes will return 503 until backend/.env is set.");
  }
});

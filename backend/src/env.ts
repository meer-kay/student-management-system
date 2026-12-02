export type AppEnv = {
  url?: string;
  key?: string;
  port: number;
  origin: string;
  configured: boolean;
};

export function getEnv(): AppEnv {
  const url = process.env.SUPABASE_URL?.trim() || undefined;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || undefined;
  const parsedPort = Number(process.env.PORT ?? 4000);
  const port = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 4000;
  const origin = process.env.CLIENT_ORIGIN?.trim() || "http://localhost:3000";

  return {
    url,
    key,
    port,
    origin,
    configured: Boolean(url && key),
  };
}

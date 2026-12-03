
export type AppEnv = {
  port: number;
  origin: string;
  configured: boolean;
};

export function getEnv(): AppEnv {
  const parsedPort = Number(process.env.PORT ?? 4000);

  const port =
    Number.isInteger(parsedPort) && parsedPort > 0
      ? parsedPort
      : 4000;

  const origin =
    process.env.CLIENT_ORIGIN?.trim() || "http://localhost:3000";

  const configured = Boolean(process.env.DATABASE_URL?.trim());

  return { port, origin, configured };
}

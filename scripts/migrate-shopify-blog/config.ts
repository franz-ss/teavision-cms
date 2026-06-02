import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export const DEFAULT_BLOG_HANDLE = "teavision-blogs";

type Env = NodeJS.ProcessEnv;

function parseEnvLine(line: string): readonly [string, string] | undefined {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) return undefined;

  const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
  if (!match) return undefined;

  const [, key, rawValue] = match;
  const value = rawValue.trim().replace(/^(['"])(.*)\1$/, "$2");

  return [key, value];
}

export function loadEnvFile(
  filePath: string,
  env: Env = process.env,
  protectedKeys: ReadonlySet<string> = new Set(Object.keys(env)),
): void {
  if (!existsSync(filePath)) return;

  for (const line of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const parsed = parseEnvLine(line);
    if (!parsed) continue;

    const [key, value] = parsed;
    if (protectedKeys.has(key)) continue;

    env[key] = value;
  }
}

export function loadMigrationEnv(
  cwd: string = process.cwd(),
  env: Env = process.env,
): void {
  const protectedKeys = new Set(Object.keys(env));

  loadEnvFile(resolve(cwd, ".env"), env, protectedKeys);
  loadEnvFile(resolve(cwd, ".env.local"), env, protectedKeys);
}

export function getArgValue(
  argv: readonly string[],
  name: string,
  fallback: string,
): string {
  const index = argv.indexOf(name);
  if (index === -1) return fallback;

  const value = argv[index + 1]?.trim();
  if (!value || value.startsWith("--")) return fallback;

  return value;
}

export function getBlogHandle(
  env: Env = process.env,
  argv: readonly string[] = process.argv,
): string {
  const fallback = env.MIGRATE_BLOG_HANDLE?.trim() || DEFAULT_BLOG_HANDLE;

  return getArgValue(argv, "--blog", fallback);
}

export function shouldExecute(argv: readonly string[] = process.argv): boolean {
  return argv.includes("--execute");
}

export function getSanityWriteToken(env: Env = process.env): string | undefined {
  return env.SANITY_API_WRITE_TOKEN?.trim() || env.SANITY_AUTH_TOKEN?.trim();
}

export function requireEnv(name: string, env: Env = process.env): string {
  const value = env[name]?.trim();
  if (!value) throw new Error(`Missing environment variable: ${name}`);

  return value;
}

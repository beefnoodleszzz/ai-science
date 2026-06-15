import { app, safeStorage } from "electron";
import { promises as fs } from "node:fs";
import * as path from "node:path";

type SecretFile = Record<string, string>; // provider -> base64(buffer)

const secretPath = () => path.join(app.getPath("userData"), "secrets.json");

async function readSecretFile(): Promise<SecretFile> {
  try {
    return JSON.parse(await fs.readFile(secretPath(), "utf8")) as SecretFile;
  } catch {
    return {};
  }
}

export async function upsertSecret(provider: string, rawKey: string) {
  const sf = safeStorage as any;
  const hasAsync = typeof sf.isAsyncEncryptionAvailable === "function" 
    ? await sf.isAsyncEncryptionAvailable() 
    : false;
  
  if (!hasAsync && !safeStorage.isEncryptionAvailable()) {
    throw new Error("Local secure storage is not available on this machine.");
  }

  const encrypted = await (sf.encryptStringAsync
    ? sf.encryptStringAsync(rawKey)
    : Promise.resolve(safeStorage.encryptString(rawKey)));

  const current = await readSecretFile();
  current[provider] = encrypted.toString("base64");
  await fs.writeFile(secretPath(), JSON.stringify(current, null, 2), "utf8");
}

export async function readSecret(provider: string): Promise<string | null> {
  const current = await readSecretFile();
  const value = current[provider];
  if (!value) return null;

  const encrypted = Buffer.from(value, "base64");
  const sf = safeStorage as any;
  if (sf.decryptStringAsync) {
    const { result } = await sf.decryptStringAsync(encrypted);
    return result;
  }

  return safeStorage.decryptString(encrypted);
}

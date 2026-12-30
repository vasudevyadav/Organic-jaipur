import { checkSpace, rotate } from "./backup-storage.mjs";
import { sendIssueAlert } from "../src/lib/issue-alert.mjs";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile, stat } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { decryptBackup, encryptBackup, fetchBackup } from "../src/lib/backup.mjs";

const directory = fileURLToPath(new URL("../private-backups/", import.meta.url));
const config = join(homedir(), ".organic-jaipur");
const keyFile = join(config, "backup.key");

async function secret(file) {
  const info = await stat(file);
  if (info.mode & 0o077 || info.uid !== process.getuid()) throw new Error("Unsafe permissions");
  const value = (await readFile(file, "utf8")).trim();
  if (!value) throw new Error("Empty secret");
  return value;
}

async function run() {
  process.umask(0o077);
  const [mode, input] = process.argv.slice(2);
  if (mode === "init") {
    await mkdir(config, { recursive: true, mode: 0o700 });
    await writeFile(keyFile, randomBytes(32).toString("base64url"), { flag: "wx", mode: 0o600 });
    console.log("Key created at ~/.organic-jaipur/backup.key. Save a separate secure copy.");
    return;
  }
  await mkdir(directory, { recursive: true, mode: 0o700 });
  if (mode === "open" && input?.endsWith(".ojbackup")) {
    const password = process.env.OJ_BACKUP_PASSPHRASE ?? await secret(keyFile);
    const data = await decryptBackup(await readFile(input), password);
    const output = join(directory, Date.now() + ".ojbackup.json");
    await writeFile(output, new Uint8Array(data), { flag: "wx", mode: 0o600 });
    console.log("Decrypted private data:", output);
    return;
  }
  if (mode !== "daily") throw new Error("Invalid mode");
  const password = await secret(keyFile);
  const adminPassword = execFileSync("/usr/bin/security", [
    "find-generic-password", "-s", "store.organicjaipur.backup", "-a", "admin", "-w",
  ], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  if (!adminPassword) throw new Error("Missing login");
  const login = await fetch("https://organicjaipur.store/api/admin/login", {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(30000),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: adminPassword }),
  });
  const cookie = login.headers.get("set-cookie")?.split(";")[0];
  if (!login.ok || !cookie?.startsWith("oj_admin_session=")) throw new Error("Login failed");
  const data = await fetchBackup(cookie);
  const bytes = await encryptBackup(data, password);
  await checkSpace(directory, bytes.length);
  const path = join(directory, "auto-" + new Date().toISOString().replaceAll(":", "-") + ".ojbackup");
  await writeFile(path, bytes, { flag: "wx", mode: 0o600 });
  const check = await decryptBackup(await readFile(path), password);
  if (!Buffer.from(check).equals(Buffer.from(data))) throw new Error("Verification failed");
  await rotate(directory, path);
  console.log("Encrypted backup verified:", path);
}

run().catch(async (error) => {
  if (process.argv[2] === "daily") {
    const { config: load } = await import("dotenv");
    for (const file of [".env.local", ".env"]) {
      load({ path: fileURLToPath(new URL("../" + file, import.meta.url)), quiet: true });
    }
    await sendIssueAlert(["storage", "ENOSPC", "EDQUOT"].includes(error?.code ?? error?.message) ? "storage" : "daily");
  }
  console.error("Backup operation failed. Check mode, file, key, permissions, admin login and connectivity.");
  process.exitCode = 1;
});

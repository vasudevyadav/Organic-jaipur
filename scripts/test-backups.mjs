import assert from "node:assert/strict";
import { mkdtemp, writeFile, readdir, truncate, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { encryptBackup, decryptBackup } from "../src/lib/backup.mjs";
import { sendIssueAlert } from "../src/lib/issue-alert.mjs";
import { rotate, checkSpace } from "./backup-storage.mjs";

const password = "example-test-only";
const data = Buffer.from("dummy order".repeat(1000));
const encrypted = await encryptBackup(data, password);
assert(encrypted.length < data.length);
assert.deepEqual(Buffer.from(await decryptBackup(encrypted, password)), data);
await assert.rejects(decryptBackup(encrypted, "wrong"));
encrypted[45] ^= 1;
await assert.rejects(decryptBackup(encrypted, password));

const dir = await mkdtemp(join(tmpdir(), "oj-backup-test-"));
try {
  await assert.rejects(checkSpace(dir, 51 * 1024 * 1024));
  const manual = join(dir, "manual.ojbackup");
  await writeFile(manual, "manual");
  const files = Array.from({ length: 9 }, (_, i) => join(dir, "auto-2026-01-0" + (i+1) + "T09-00-00-000Z.ojbackup"));
  for (const file of files) await writeFile(file, "example");
  await assert.rejects(rotate(dir, "missing"));
  assert.equal((await readdir(dir)).length, 10);
  await rotate(dir, files[8]);
  assert.equal((await readdir(dir)).length, 8);
  await truncate(files[8], 50 * 1024 * 1024);
  await rotate(dir, files[8]);
  assert.deepEqual((await readdir(dir)).sort(), ["auto-2026-01-09T09-00-00-000Z.ojbackup", "manual.ojbackup"]);
} finally {
  await rm(dir, { recursive: true });
}

process.env.GMAIL_USER = "";
process.env.OJ_ALERT_EMAIL = "admin@example.invalid";
process.env.RESEND_API_KEY = "mock";
process.env.ORDER_EMAIL_FROM = "alerts@example.invalid";
const requests = [];
globalThis.fetch = async (_, options) => {
  requests.push(JSON.parse(options.body));
  return new Response();
};
assert.equal(await sendIssueAlert("database"), true);
assert.equal(await sendIssueAlert("database"), false);
assert.equal(await sendIssueAlert("storage"), true);
assert.equal(requests.length, 2);
assert.deepEqual(requests[0].to, ["admin@example.invalid"]);
assert.equal(await sendIssueAlert("untrusted message"), false);
console.log("Backup, retention and mock email checks passed.");

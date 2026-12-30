import { readdir, stat, unlink, statfs } from "node:fs/promises";
import { join } from "node:path";

const limit = 50 * 1024 * 1024;
export async function checkSpace(folder, size) {
  const { bavail, bsize } = await statfs(folder);
  if (size > limit || bavail * bsize < size + 100 * 1024 * 1024) {
    throw new Error("storage");
  }
}

// Only manage files produced by this scheduler. Never prune the verified snapshot.
export async function rotate(folder, verified) {
  const entries = await readdir(folder, { withFileTypes: true });
  const names = entries.filter(e => e.isFile() &&
    /^auto-\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d-\d{3}Z\.ojbackup$/.test(e.name))
    .map(e => join(folder, e.name)).sort().reverse();
  if (!names.includes(verified)) throw new Error("Missing verified backup");
  let total = (await stat(verified)).size;
  let count = 1;
  for (const path of names) {
    if (path === verified) continue;
    const { size } = await stat(path);
    if (count >= 7 || total + size > limit) await unlink(path);
    else {
      count++;
      total += size;
    }
  }
}

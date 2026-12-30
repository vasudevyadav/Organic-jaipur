const encoder = new TextEncoder();
const magic = encoder.encode("OJB2");

async function derive(password, salt) {
  const material = await crypto.subtle.importKey(
    "raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
  );
}

export async function encryptBackup(data, password) {
  if (password.trim().length < 16) throw new Error("Use a longer passphrase.");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derive(password, salt);
  const compressed = await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, compressed);
  const result = new Uint8Array(32 + encrypted.byteLength);
  result.set(magic);
  result.set(salt, 4);
  result.set(iv, 20);
  result.set(new Uint8Array(encrypted), 32);
  return result;
}

export async function decryptBackup(bytes, password) {
  const legacy = new TextDecoder().decode(bytes.slice(0, 4)) === "OJB1";
  if (!legacy && !magic.every((value, i) => bytes[i] === value)) throw new Error("Invalid backup.");
  const key = await derive(password, bytes.slice(4, 20));
  const data = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(20, 32) }, key, bytes.slice(32));
  if (legacy) return data;
  return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

export async function fetchBackup(cookie) {
  const response = await fetch(cookie ? "https://organicjaipur.store/api/admin/backup" : "/api/admin/backup", {
    method: "POST", signal: AbortSignal.timeout(60000), cache: "no-store", redirect: "error",
    headers: { "X-OJ-Backup": "1", ...(cookie ? { cookie } : {}) },
  });
  if (!response.ok) throw new Error("Export failed");
  const data = await response.arrayBuffer();
  const record = JSON.parse(new TextDecoder().decode(data));
  if (record.version !== 1 || !["products", "customers", "addresses", "orders", "orderItems",
    "reviews", "coupons", "couponUsage", "messages"].every(k => Array.isArray(record[k]))) {
    throw new Error("Incomplete backup");
  }
  return data;
}

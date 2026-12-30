export const SESSION_COOKIE = "oj_admin_session";

const SESSION_DURATION = 8 * 60 * 60 * 1000;

function adminPassword(): string | null {
  return process.env.ADMIN_PASSWORD?.trim() || null;
}

async function sign(value: string): Promise<string | null> {
  const password = adminPassword();
  if (!password) return null;

  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC", key, encoder.encode(value)
  );

  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function adminSessionToken(): Promise<string | null> {
  const expires = Date.now() + SESSION_DURATION;
  const payload = `${expires}.${crypto.randomUUID()}`;
  const signature = await sign(payload);

  return signature ? `${payload}.${signature}` : null;
}

export async function isValidAdminToken(
  token: string | undefined | null
): Promise<boolean> {
  if (!token || token.length > 200) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [expiry, nonce, signature] = parts;
  const expires = Number(expiry);

  if (
    !Number.isSafeInteger(expires) ||
    expires <= Date.now() ||
    expires > Date.now() + SESSION_DURATION ||
    !/^[a-f0-9-]{36}$/i.test(nonce) ||
    !/^[a-f0-9]{64}$/.test(signature)
  ) return false;

  const expected = await sign(`${expiry}.${nonce}`);
  if (!expected || expected.length !== signature.length) return false;

  let difference = 0;

  for (let i = 0; i < expected.length; i++) {
    difference |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  }

  return difference === 0;
}

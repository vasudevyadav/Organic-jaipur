// Run with node --import tsx scripts/test-catalog.mjs. No network access needed.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
process.env.OJ_DATABASE_URL = "postgresql://test:test@127.0.0.1:1/offline";
process.env.OJ_DATABASE_URL_POOLED = "";
process.env.VERCEL_ENV = "production";
process.env.GMAIL_USER = "";
process.env.OJ_ALERT_EMAIL = "test@example.invalid";
process.env.RESEND_API_KEY = "mock";
process.env.ORDER_EMAIL_FROM = "test@example.invalid";
const messages = [];
globalThis.fetch = async (_, options) => {
  messages.push(JSON.parse(options.body));
  return new Response();
};
const pending = [];
const server = require("next/server");
server.connection = async () => {};
server.after = task => pending.push(task());
// Simulate a cache miss, even after a successful read.
require("next/cache").unstable_cache = read => read;
const { prisma } = require("../src/lib/prisma.ts");
const { getCatalog, filterProducts } = require("../src/lib/public-catalog.ts");
const sample = require("../src/lib/catalog-snapshot.json")[0];
let reads = 0;
let current;
prisma.product.findMany = async () => {
  reads++;
  if (!current) throw new Error("mock DB outage");
  return current;
};
let now = Date.now();
Date.now = () => now;
const cold = await getCatalog();
assert(cold.stale && cold.products.length);
now += 16000;
current = [{ ...sample, price: 12345 }];
const live = await getCatalog();
assert.equal(live.stale, false);
current = null;
const saved = await getCatalog();
assert(saved.stale);
assert.equal(saved.products[0].price, 12345);
assert(saved.products[0].createdAt instanceof Date);
assert.equal(filterProducts(saved.products, { maxPrice: "100" }).length, 0);
await getCatalog();
assert.equal(reads, 3);
now += 16000;
current = [];
assert.deepEqual((await getCatalog()).products, []);
await Promise.all(pending);
assert.equal(messages.length, 1);
assert(!JSON.stringify(messages).includes("12345"));
console.log("Cold fallback, last good response, retry, recovery and mock alerts passed.");

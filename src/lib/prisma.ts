import { PrismaClient } from "@prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { D1Database } from "@cloudflare/workers-types";

const clients = new WeakMap<D1Database, PrismaClient>();

export function getD1(): D1Database {
  const { env } = getCloudflareContext();

  const db = (env as unknown as { DB: D1Database }).DB;

  if (!db) {
    throw new Error("Cloudflare D1 binding DB is missing");
  }

  return db;
}

export function getPrisma(): PrismaClient {
  const db = getD1();

  let client = clients.get(db);

  if (!client) {
    client = new PrismaClient({
      adapter: new PrismaD1(db),
      log: ["error"],
    });

    clients.set(db, client);
  }

  return client;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = getPrisma();
    const value = Reflect.get(client, property, client);

    return typeof value === "function"
      ? value.bind(client)
      : value;
  },
});

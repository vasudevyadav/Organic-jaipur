CREATE TABLE IF NOT EXISTS "CheckoutRequest" (
  "requestKey" TEXT NOT NULL PRIMARY KEY,
  "requestHash" TEXT NOT NULL,
  "orderId" TEXT NOT NULL UNIQUE,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("orderId") REFERENCES "Order" ("id")
  ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "CheckoutRequest_createdAt_idx"
ON "CheckoutRequest" ("createdAt");
